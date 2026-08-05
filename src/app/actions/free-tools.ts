'use server';

import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { FreeToolFavorite } from '@/models/FreeToolFavorite';
import { UserToolCollection } from '@/models/UserToolCollection';
import { getFreeToolBySlug } from '@/config/free-tools';
import { slugify } from '@/utils';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';

// ─── Favorites ───

export async function toggleFreeToolFavorite(toolSlug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to favorite tools.' };
  }

  // Validate the tool exists in our registry
  if (!getFreeToolBySlug(toolSlug)) {
    return { error: 'Invalid tool.' };
  }

  await connectToDatabase();

  try {
    const existing = await FreeToolFavorite.findOne({
      userId: new mongoose.Types.ObjectId(session.user.id),
      toolSlug,
    });

    if (existing) {
      await FreeToolFavorite.deleteOne({ _id: existing._id });
      revalidatePath('/free-tools');
      return { success: true, favorited: false };
    }

    await FreeToolFavorite.create({
      userId: new mongoose.Types.ObjectId(session.user.id),
      toolSlug,
    });

    revalidatePath('/free-tools');
    return { success: true, favorited: true };
  } catch (error: any) {
    console.error('Toggle favorite error:', error);
    return { error: 'Failed to update favorite.' };
  }
}

export async function getUserFavorites(): Promise<string[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  await connectToDatabase();

  try {
    const favorites = await FreeToolFavorite.find({
      userId: new mongoose.Types.ObjectId(session.user.id),
    })
      .select('toolSlug')
      .lean();

    return favorites.map((f) => f.toolSlug);
  } catch {
    return [];
  }
}

// ─── Collections ───

export async function createToolCollection(name: string, description?: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to create collections.' };
  }

  const trimmedName = name.trim();
  if (!trimmedName || trimmedName.length > 100) {
    return { error: 'Collection name must be between 1 and 100 characters.' };
  }

  await connectToDatabase();

  try {
    const slug = slugify(trimmedName);
    const userId = new mongoose.Types.ObjectId(session.user.id);

    // Check for duplicate slug for this user
    const existing = await UserToolCollection.findOne({ userId, slug });
    if (existing) {
      return { error: 'A collection with this name already exists.' };
    }

    const collection = await UserToolCollection.create({
      userId,
      name: trimmedName,
      slug,
      description: description?.trim().slice(0, 500),
      toolSlugs: [],
    });

    revalidatePath('/free-tools');
    return { success: true, collection: JSON.parse(JSON.stringify(collection)) };
  } catch (error: any) {
    console.error('Create collection error:', error);
    return { error: 'Failed to create collection.' };
  }
}

export async function renameToolCollection(collectionId: string, newName: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized.' };
  }

  const trimmedName = newName.trim();
  if (!trimmedName || trimmedName.length > 100) {
    return { error: 'Collection name must be between 1 and 100 characters.' };
  }

  await connectToDatabase();

  try {
    const userId = new mongoose.Types.ObjectId(session.user.id);
    const newSlug = slugify(trimmedName);

    // Check for slug conflict
    const conflict = await UserToolCollection.findOne({
      userId,
      slug: newSlug,
      _id: { $ne: new mongoose.Types.ObjectId(collectionId) },
    });
    if (conflict) {
      return { error: 'A collection with this name already exists.' };
    }

    const result = await UserToolCollection.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(collectionId), userId },
      { name: trimmedName, slug: newSlug },
      { new: true }
    );

    if (!result) return { error: 'Collection not found.' };

    revalidatePath('/free-tools');
    return { success: true, collection: JSON.parse(JSON.stringify(result)) };
  } catch (error: any) {
    console.error('Rename collection error:', error);
    return { error: 'Failed to rename collection.' };
  }
}

export async function deleteToolCollection(collectionId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized.' };
  }

  await connectToDatabase();

  try {
    const result = await UserToolCollection.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(collectionId),
      userId: new mongoose.Types.ObjectId(session.user.id),
    });

    if (!result) return { error: 'Collection not found.' };

    revalidatePath('/free-tools');
    return { success: true };
  } catch (error: any) {
    console.error('Delete collection error:', error);
    return { error: 'Failed to delete collection.' };
  }
}

export async function addToolToCollection(collectionId: string, toolSlug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized.' };
  }

  if (!getFreeToolBySlug(toolSlug)) {
    return { error: 'Invalid tool.' };
  }

  await connectToDatabase();

  try {
    const result = await UserToolCollection.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(collectionId),
        userId: new mongoose.Types.ObjectId(session.user.id),
      },
      { $addToSet: { toolSlugs: toolSlug } },
      { new: true }
    );

    if (!result) return { error: 'Collection not found.' };

    revalidatePath('/free-tools');
    return { success: true, collection: JSON.parse(JSON.stringify(result)) };
  } catch (error: any) {
    console.error('Add to collection error:', error);
    return { error: 'Failed to add tool to collection.' };
  }
}

export async function removeToolFromCollection(collectionId: string, toolSlug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized.' };
  }

  await connectToDatabase();

  try {
    const result = await UserToolCollection.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(collectionId),
        userId: new mongoose.Types.ObjectId(session.user.id),
      },
      { $pull: { toolSlugs: toolSlug } },
      { new: true }
    );

    if (!result) return { error: 'Collection not found.' };

    revalidatePath('/free-tools');
    return { success: true, collection: JSON.parse(JSON.stringify(result)) };
  } catch (error: any) {
    console.error('Remove from collection error:', error);
    return { error: 'Failed to remove tool from collection.' };
  }
}

export async function togglePinCollection(collectionId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized.' };
  }

  await connectToDatabase();

  try {
    const collection = await UserToolCollection.findOne({
      _id: new mongoose.Types.ObjectId(collectionId),
      userId: new mongoose.Types.ObjectId(session.user.id),
    });

    if (!collection) return { error: 'Collection not found.' };

    collection.isPinned = !collection.isPinned;
    await collection.save();

    revalidatePath('/free-tools');
    return { success: true, isPinned: collection.isPinned };
  } catch (error: any) {
    console.error('Toggle pin error:', error);
    return { error: 'Failed to update collection.' };
  }
}

export async function getUserCollections() {
  const session = await auth();
  if (!session?.user?.id) return [];

  await connectToDatabase();

  try {
    const collections = await UserToolCollection.find({
      userId: new mongoose.Types.ObjectId(session.user.id),
    })
      .sort({ isPinned: -1, updatedAt: -1 })
      .lean();

    return JSON.parse(JSON.stringify(collections));
  } catch {
    return [];
  }
}

export async function reorderCollectionTools(collectionId: string, toolSlugs: string[]) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized.' };
  }

  await connectToDatabase();

  try {
    const result = await UserToolCollection.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(collectionId),
        userId: new mongoose.Types.ObjectId(session.user.id),
      },
      { toolSlugs },
      { new: true }
    );

    if (!result) return { error: 'Collection not found.' };

    return { success: true };
  } catch (error: any) {
    console.error('Reorder error:', error);
    return { error: 'Failed to reorder tools.' };
  }
}
