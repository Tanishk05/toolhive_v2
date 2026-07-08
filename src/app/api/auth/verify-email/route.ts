import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { User } from '@/models';

// Using a basic mock JWT decoder for demonstration.
// In production, use `jsonwebtoken` or `jose` for proper cryptographic verification.
function decodeMockToken(token: string) {
  try {
    const payload = Buffer.from(token, 'base64').toString('utf-8');
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'Missing token' }, { status: 400 });
  }

  const decoded = decodeMockToken(token);
  if (!decoded || !decoded.userId) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
  }

  try {
    await connectToDatabase();

    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.emailVerified) {
      return NextResponse.redirect(new URL('/login?verified=already', request.url));
    }

    user.emailVerified = new Date();
    await user.save();

    return NextResponse.redirect(new URL('/login?verified=success', request.url));
  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
