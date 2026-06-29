'use server';

import { InteractionService } from '@/services/interaction.service';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

const interactionService = new InteractionService();

export async function toggleBookmarkAction(
  targetId: string,
  targetType: 'Tool' | 'Workflow' | 'Blog' | 'Collection'
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to bookmark items.' };
  }

  try {
    const result = await interactionService.toggleBookmark(session.user.id, targetId, targetType);

    // Revalidate paths where bookmarks might be shown
    revalidatePath('/discover');
    revalidatePath('/tools');
    revalidatePath(`/tools/[slug]`, 'page');
    revalidatePath('/workflows');
    revalidatePath(`/workflows/[slug]`, 'page');
    revalidatePath('/collections');

    return { success: true, bookmarked: result.bookmarked };
  } catch (error: any) {
    console.error('Bookmark Error:', error);
    return { error: error.message || 'Failed to toggle bookmark.' };
  }
}

export async function submitReviewAction(
  targetId: string,
  targetType: 'Tool' | 'Workflow',
  data: { rating: number; content: string; title?: string }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to submit a review.' };
  }

  try {
    const review = await interactionService.addReview(session.user.id, targetId, targetType, data);

    revalidatePath(`/tools/[slug]`, 'page');
    revalidatePath(`/workflows/[slug]`, 'page');

    return { success: true, review: JSON.parse(JSON.stringify(review)) };
  } catch (error: any) {
    console.error('Review Error:', error);
    return { error: error.message || 'Failed to submit review.' };
  }
}

export async function logActivityAction(
  targetId: string,
  targetType: string,
  action: 'VIEW' | 'SEARCH' | 'COMPARE',
  metadata?: Record<string, any>
) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Unauthorized' };

  try {
    const { HistoryService } = await import('@/services/history.service');
    const historyService = new HistoryService();

    await historyService.logActivity(session.user.id, targetId, targetType, action, metadata);
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to log activity' };
  }
}
