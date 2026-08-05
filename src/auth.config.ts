import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';
import Credentials from 'next-auth/providers/credentials';

// Edge-compatible config
export const authConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
    // Credentials logic is implemented fully in auth.ts because bcrypt is not Edge compatible.
    // However, the provider definition is placed here so middleware knows it exists.
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize() {
        return null; // Implemented in auth.ts
      },
    }),
  ],
  pages: {
    signIn: '/login',
    newUser: '/register',
    error: '/login', // Error code passed in query string as ?error=
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const protectedRoutes = [
        '/dashboard',
        '/studio',
        '/settings',
        '/admin',
        '/profile', // assuming this is a route based on prompt
        '/collections/new',
        '/collections/edit',
        '/collections/manage',
        '/saved',
        '/premium',
        '/marketplace/manage',
        '/marketplace/publish',
        '/agents/new',
        '/agents/publish',
        '/mcp/manage',
        '/api/user',
      ];
      const isOnProtectedRoute = protectedRoutes.some((route) =>
        nextUrl.pathname.startsWith(route)
      );

      if (isOnProtectedRoute) {
        if (isLoggedIn) return true;
        return false; // Redirect unauthenticated users to login page
      }

      const isOnAuthRoute =
        nextUrl.pathname.startsWith('/login') || nextUrl.pathname.startsWith('/register');

      if (isOnAuthRoute && isLoggedIn) {
        return Response.redirect(new URL('/dashboard', nextUrl));
      }

      return true;
    },
    // Add user ID to the token
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || 'USER'; // Assuming we extend User interface
        token.onboardingStatus = (user as any).onboardingStatus || 'PENDING';
      }
      if (trigger === 'update' && session) {
        token = { ...token, ...session };
      }
      return token;
    },
    // Expose user ID and role on the session
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as any).role = token.role;
        (session.user as any).onboardingStatus = token.onboardingStatus;
      }
      return session;
    },
  },
  session: { strategy: 'jwt' },
} satisfies NextAuthConfig;
