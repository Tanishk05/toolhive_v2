import NextAuth from 'next-auth';
import { MongoDBAdapter } from '@auth/mongodb-adapter';
import clientPromise from '@/lib/auth/client';
import { authConfig } from './auth.config';
import Credentials from 'next-auth/providers/credentials';
import { compare } from 'bcryptjs';
import { connectToDatabase } from '@/lib/db/mongoose';
import { User } from '@/models';

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  ...authConfig,
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    ...authConfig.providers.filter((p: any) => p.id !== 'credentials'),
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        await connectToDatabase();

        // Find user by email. We use lean to return a plain JS object
        const user = await User.findOne({ email: credentials.email }).lean();

        if (!user || !(user as any).password) return null; // If they don't have a password, they signed up with OAuth

        // Verify password
        const isPasswordValid = await compare(
          credentials.password as string,
          (user as any).password
        );

        if (!isPasswordValid) return null;

        // Strip password before returning
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: (user as any).role,
          onboardingStatus: (user as any).onboardingStatus,
        };
      },
    }),
  ],
});
