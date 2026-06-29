'use server';

import { signIn, signOut } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { User } from '@/models';
import { hash } from 'bcryptjs';
import { AuthError } from 'next-auth';
import { z } from 'zod';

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

    await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // TODO: Generate verification token and send email

    return { success: 'Registration successful! Please login.' };
  } catch (error) {
    console.error('Registration error:', error);
    return { error: 'Internal Server Error' };
  }
}

export async function logoutAction() {
  await signOut({ redirect: false });
}

// Additional actions like verifyEmail, resetPassword will be added here
