import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { CommunityPost } from '@/models/CommunityPost';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const type = searchParams.get('type'); // DISCUSSION, QUESTION, TUTORIAL, PROJECT

    const query: any = { status: 'PUBLISHED' };
    if (type) query.type = type;

    const posts = await CommunityPost.find(query)
      .populate('authorId', 'name email image')
      .sort({ createdAt: -1 })
      .limit(limit);

    return successResponse(posts);
  } catch (error) {
    return errorResponse('Failed to fetch community posts', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.title) + '-' + Math.random().toString(36).substring(2, 8);
    const session = await auth();
    if (!session?.user?.id) return errorResponse('Unauthorized', null, 401);
    const dummyUserId = session.user.id; // Renamed for compatibility with existing code

    const newPost = new CommunityPost({
      type: body.type || 'DISCUSSION',
      title: body.title,
      slug,
      content: body.content,
      authorId: dummyUserId,
      linkedEntities: body.linkedEntities || [],
      tags: body.tags || [],
      repositoryUrl: body.repositoryUrl,
      demoUrl: body.demoUrl,
    });

    await newPost.save();

    // Index to Knowledge Graph
    GraphBuilder.indexCommunityPost(newPost).catch(console.error);

    // AI Knowledge Engine (Phase 13.6.1 mock)
    // AIQueue.add('summarize-post', { postId: newPost._id });

    return successResponse(newPost, 201);
  } catch (error) {
    return errorResponse('Failed to create community post', error);
  }
}
