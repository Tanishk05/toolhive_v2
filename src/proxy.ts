import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || '';
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || '';

const ratelimit =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(100, '10 s'),
        analytics: true,
      })
    : null;

const { auth } = NextAuth(authConfig);

export default async function proxy(req: NextRequest, ctx: any) {
  // Pass NextAuth API routes directly to auth middleware
  if (req.nextUrl.pathname.startsWith('/api/auth')) {
    return auth(req as any, ctx);
  }

  // Rate limiting for other API routes
  if (req.nextUrl.pathname.startsWith('/api')) {
    if (ratelimit) {
      try {
        const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
        const { success, limit, reset, remaining } = await ratelimit.limit(ip);

        if (!success) {
          return NextResponse.json(
            { error: 'Too Many Requests', message: 'Rate limit exceeded.' },
            {
              status: 429,
              headers: {
                'X-RateLimit-Limit': limit.toString(),
                'X-RateLimit-Remaining': remaining.toString(),
                'X-RateLimit-Reset': reset.toString(),
              },
            }
          );
        }

        const response = NextResponse.next();
        response.headers.set('X-RateLimit-Limit', limit.toString());
        response.headers.set('X-RateLimit-Remaining', remaining.toString());
        response.headers.set('X-RateLimit-Reset', reset.toString());
        return response;
      } catch (error) {
        // If redis fails, allow request to pass through
        console.error('Rate limit error:', error);
        return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  // NextAuth for all other routes
  return auth(req as any, ctx);
}

export const config = {
  // Matches all routes except next internals, static files, and images
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
