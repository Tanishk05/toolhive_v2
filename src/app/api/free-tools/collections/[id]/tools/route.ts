import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { UserToolCollection } from '@/models/UserToolCollection';
import { getFreeToolBySlug } from '@/config/free-tools';
import mongoose from 'mongoose';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** POST /api/free-tools/collections/[id]/tools — Add a tool to a collection */
export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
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

  const result = await UserToolCollection.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(session.user.id),
    },
    { $addToSet: { toolSlugs: toolSlug } },
    { new: true }
  ).lean();

  if (!result) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  return NextResponse.json({ collection: JSON.parse(JSON.stringify(result)) });
}

/** DELETE /api/free-tools/collections/[id]/tools — Remove a tool from a collection */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { toolSlug } = body;

  if (!toolSlug || typeof toolSlug !== 'string') {
    return NextResponse.json({ error: 'Invalid tool slug' }, { status: 400 });
  }

  await connectToDatabase();

  const result = await UserToolCollection.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(session.user.id),
    },
    { $pull: { toolSlugs: toolSlug } },
    { new: true }
  ).lean();

  if (!result) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  return NextResponse.json({ collection: JSON.parse(JSON.stringify(result)) });
}
