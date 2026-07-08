import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Review } from '@/models/Review';
import { EntityIndex } from '@/models/EntityIndex';
import { UserProfile } from '@/models/UserProfile';
import { successResponse, errorResponse } from '@/lib/api-response';
import { EventBus } from '@/lib/events/EventBus';
import mongoose from 'mongoose';

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const toolId = searchParams.get('toolId');
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const sort = searchParams.get('sort') || 'recent'; // 'recent' or 'helpful'

    if (!toolId || !mongoose.Types.ObjectId.isValid(toolId)) {
      return NextResponse.json({ success: false, error: 'Invalid toolId' }, { status: 400 });
    }

    const sortConfig: any = sort === 'helpful' ? { upvotes: -1, createdAt: -1 } : { createdAt: -1 };

    const reviews = await Review.find({
      toolId: new mongoose.Types.ObjectId(toolId),
      status: 'PUBLISHED',
    })
      .sort(sortConfig)
      .limit(limit)
      .lean()
      .exec();

    return successResponse({
      toolId,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    return errorResponse('Failed to fetch reviews', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { toolId, userId, rating, title, content, pros, cons, useCases, experienceLevel } = body;

    if (!toolId || !userId || !rating || !title || !content) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // 1. Validate User
    const userProfile = await UserProfile.findOne({ userId }).exec();
    if (!userProfile) {
      return NextResponse.json(
        { success: false, error: 'User profile not found. Please complete registration.' },
        { status: 403 }
      );
    }

    if (userProfile.isBanned) {
      return NextResponse.json(
        { success: false, error: 'Account is suspended from participating in the community.' },
        { status: 403 }
      );
    }

    // 2. Validate Tool
    const tool = await EntityIndex.findById(toolId).exec();
    if (!tool) {
      return NextResponse.json({ success: false, error: 'Tool not found' }, { status: 404 });
    }

    // 3. Create Review
    const newReview = new Review({
      toolId: new mongoose.Types.ObjectId(toolId),
      userId,
      rating,
      title,
      content,
      pros,
      cons,
      useCases,
      experienceLevel,
      status: 'PUBLISHED',
    });

    await newReview.save();

    // 4. Update User Profile stats
    userProfile.reviewCount += 1;
    await userProfile.save();

    // 5. Broadcast Event for Reputation Engine and Graph Intelligence
    EventBus.publish('review.published', {
      reviewId: newReview._id.toString(),
      toolId,
      userId,
      rating,
    });

    return successResponse({ success: true, reviewId: newReview._id });
  } catch (error: any) {
    // Handle duplicate review error
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this tool.' },
        { status: 409 }
      );
    }
    return errorResponse('Failed to publish review', error);
  }
}
