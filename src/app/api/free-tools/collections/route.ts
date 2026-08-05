import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { UserToolCollection } from '@/models/UserToolCollection';
import { slugify } from '@/utils';
import mongoose from 'mongoose';

/** GET /api/free-tools/collections — Get all collections for the current user */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ collections: [] });
  }

  await connectToDatabase();

  const collections = await UserToolCollection.find({
    userId: new mongoose.Types.ObjectId(session.user.id),
  })
    .sort({ isPinned: -1, updatedAt: -1 })
    .lean();

  return NextResponse.json({
    collections: JSON.parse(JSON.stringify(collections)),
  });
}

/** POST /api/free-tools/collections — Create a new collection */
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { name, description } = body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  }

  if (name.trim().length > 100) {
    return NextResponse.json({ error: 'Name must be 100 characters or less' }, { status: 400 });
  }

  await connectToDatabase();

  const userId = new mongoose.Types.ObjectId(session.user.id);
  const slug = slugify(name.trim());

  // Check for duplicates
  const existing = await UserToolCollection.findOne({ userId, slug });
  if (existing) {
    return NextResponse.json(
      { error: 'A collection with this name already exists' },
      { status: 409 }
    );
  }

  const collection = await UserToolCollection.create({
    userId,
    name: name.trim(),
    slug,
    description: description?.trim()?.slice(0, 500),
    toolSlugs: [],
  });

  return NextResponse.json({ collection: JSON.parse(JSON.stringify(collection)) }, { status: 201 });
}
