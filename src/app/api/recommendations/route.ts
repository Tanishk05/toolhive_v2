import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { successResponse, errorResponse } from '@/lib/api-response';
import { RecommendationEngine } from '@/lib/recommendations/engines/RecommendationEngine';
import { AffinityProfileManager } from '@/lib/recommendations/AffinityProfile';

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'anonymous_user_1';
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    // Retrieve the user's affinity profile (or get an empty one for anonymous users)
    const profile = AffinityProfileManager.getProfile(userId);

    // Generate personalized, deterministic recommendations
    const recommendations = await RecommendationEngine.generatePersonalizedFeed(profile, limit);

    return successResponse({
      userId,
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    return errorResponse('Failed to generate recommendations', error);
  }
}

// Simple POST endpoint to track interaction signals
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'anonymous_user_1', toolId, tags = [], type, action } = body;

    if (!toolId || !type) {
      return NextResponse.json(
        { success: false, error: 'Missing toolId or type' },
        { status: 400 }
      );
    }

    if (action === 'view') {
      AffinityProfileManager.trackView(userId, toolId, tags, type);
    } else if (action === 'bookmark') {
      AffinityProfileManager.trackBookmark(userId, toolId, tags, type);
    }

    return successResponse({ success: true });
  } catch (error) {
    return errorResponse('Failed to track interaction', error);
  }
}
