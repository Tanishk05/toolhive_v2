import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { FreeToolFavorite } from '@/models/FreeToolFavorite';
import { getFreeToolBySlug } from '@/config/free-tools';
import mongoose from 'mongoose';

/** GET /api/free-tools/favorites — Get all favorited tool slugs for the current user */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ favorites: [] });
  }

  await connectToDatabase();

  const favorites = await FreeToolFavorite.find({
    userId: new mongoose.Types.ObjectId(session.user.id),
  })
    .select('toolSlug')
    .lean();

  return NextResponse.json({
    favorites: favorites.map((f) => f.toolSlug),
  });
}

/** POST /api/free-tools/favorites — Toggle favorite for a tool slug */
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { toolSlug } = body;

  if (!toolSlug || typeof toolSlug !== 'string') {
    return NextResponse.json({ error: 'Invalid tool slug' }, { status: 400 });
  }

  if (!getFreeToolBySlug(toolSlug)) {
    return NextResponse.json({ error: 'Tool not found' }, { status: 404 });
  }

  await connectToDatabase();

  const userId = new mongoose.Types.ObjectId(session.user.id);
  const existing = await FreeToolFavorite.findOne({ userId, toolSlug });

  if (existing) {
    await FreeToolFavorite.deleteOne({ _id: existing._id });
    return NextResponse.json({ favorited: false });
  }

  await FreeToolFavorite.create({ userId, toolSlug });
  return NextResponse.json({ favorited: true });
}
