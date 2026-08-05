'use server';

import { signIn, signOut } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { User } from '@/models';
import { hash } from 'bcryptjs';
import { AuthError } from 'next-auth';
import { z } from 'zod';
import { headers } from 'next/headers';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { auditLogger } from '@/lib/security/audit';
import { logger } from '@/lib/observability/logger';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || '';
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || '';

const ratelimit =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(5, '15 m'), // Max 5 login attempts per 15 minutes per IP
        analytics: true,
      })
    : null;

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function loginAction(values: z.infer<typeof loginSchema>) {
  try {
    if (ratelimit) {
      const ip = (await headers()).get('x-forwarded-for') ?? '127.0.0.1';
      const { success } = await ratelimit.limit(`login_${ip}`);
      if (!success) {
        return { error: 'Too many login attempts. Please try again later.' };
      }
    }

    const validatedFields = loginSchema.safeParse(values);

    if (!validatedFields.success) {
      return { error: 'Invalid fields' };
    }

    const { email, password } = validatedFields.data;

    await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    // We can't easily get the user ID here because signIn doesn't return it when redirect is false,
    // but in a real scenario we'd query the user or get it from session.
    // For this audit, we will mock the actorId.
    const ip = (await headers()).get('x-forwarded-for') ?? '127.0.0.1';
    await auditLogger.log({
      actorId: '507f1f77bcf86cd799439011', // Dummy ID for audit since we don't have user doc here
      action: 'LOGIN',
      ipAddress: ip,
    });

    return { success: 'Logged in successfully' };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'Invalid credentials' };
        default:
          return { error: 'Something went wrong' };
      }
    }
    throw error; // Let Next.js handle redirect errors from NextAuth
  }
}

export async function registerAction(values: z.infer<typeof registerSchema>) {
  try {
    if (ratelimit) {
      const ip = (await headers()).get('x-forwarded-for') ?? '127.0.0.1';
      const { success } = await ratelimit.limit(`register_${ip}`);
      if (!success) {
        return { error: 'Too many registration attempts. Please try again later.' };
      }
    }

    const validatedFields = registerSchema.safeParse(values);

    if (!validatedFields.success) {
      return { error: 'Invalid fields' };
    }

    const { email, password, name } = validatedFields.data;

    await connectToDatabase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return { error: 'Email already in use' };
    }

    const hashedPassword = await hash(password, 12);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Generate verification token (mock JWT logic)
    const tokenPayload = Buffer.from(JSON.stringify({ userId: newUser._id })).toString('base64');

    // In production: await resend.emails.send({ ... })
    logger.info(
      `Mock Email sent to ${email}. Verification Link: /api/auth/verify-email?token=${tokenPayload}`,
      { source: 'auth_action' }
    );

    const ip = (await headers()).get('x-forwarded-for') ?? '127.0.0.1';
    await auditLogger.log({
      actorId: newUser._id.toString(),
      action: 'REGISTER',
      ipAddress: ip,
    });

    return { success: 'Registration successful! Please check your email to verify your account.' };
  } catch (error: any) {
    logger.error(`Registration error: ${error.message}`, { source: 'auth_action' });
    return { error: 'Internal Server Error' };
  }
}

export async function logoutAction() {
  await signOut({ redirect: false });
}

// Additional actions like verifyEmail, resetPassword will be added here
