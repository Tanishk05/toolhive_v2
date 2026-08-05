import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { UserToolCollection } from '@/models/UserToolCollection';
import { slugify } from '@/utils';
import mongoose from 'mongoose';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** GET /api/free-tools/collections/[id] — Get a single collection */
export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectToDatabase();

  const collection = await UserToolCollection.findOne({
    _id: new mongoose.Types.ObjectId(id),
    userId: new mongoose.Types.ObjectId(session.user.id),
  }).lean();

  if (!collection) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  return NextResponse.json({ collection: JSON.parse(JSON.stringify(collection)) });
}

/** PATCH /api/free-tools/collections/[id] — Update collection (rename, pin, reorder) */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const userId = new mongoose.Types.ObjectId(session.user.id);

  await connectToDatabase();

  const updates: Record<string, any> = {};

  if (body.name !== undefined) {
    const trimmedName = body.name.trim();
    if (!trimmedName || trimmedName.length > 100) {
      return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
    }
    const newSlug = slugify(trimmedName);

    // Check slug conflict
    const conflict = await UserToolCollection.findOne({
      userId,
      slug: newSlug,
      _id: { $ne: new mongoose.Types.ObjectId(id) },
    });
    if (conflict) {
      return NextResponse.json({ error: 'Name already taken' }, { status: 409 });
    }

    updates.name = trimmedName;
    updates.slug = newSlug;
  }

  if (body.description !== undefined) {
    updates.description = body.description?.trim()?.slice(0, 500) || '';
  }

  if (body.isPinned !== undefined) {
    updates.isPinned = Boolean(body.isPinned);
  }

  if (body.toolSlugs !== undefined && Array.isArray(body.toolSlugs)) {
    updates.toolSlugs = body.toolSlugs.filter((s: any) => typeof s === 'string');
  }

  if (body.color !== undefined) {
    updates.color = body.color;
  }

  if (body.icon !== undefined) {
    updates.icon = body.icon;
  }

  const result = await UserToolCollection.findOneAndUpdate(
    { _id: new mongoose.Types.ObjectId(id), userId },
    updates,
    { new: true }
  ).lean();

  if (!result) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  return NextResponse.json({ collection: JSON.parse(JSON.stringify(result)) });
}

/** DELETE /api/free-tools/collections/[id] — Delete a collection */
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectToDatabase();

  const result = await UserToolCollection.findOneAndDelete({
    _id: new mongoose.Types.ObjectId(id),
    userId: new mongoose.Types.ObjectId(session.user.id),
  });

  if (!result) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
