import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { Blueprint } from '@/models/Blueprint';
import { connectToDatabase } from '@/lib/db/mongoose';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const exportFormat = searchParams.get('export'); // 'json' or 'yaml'

    // If requesting a specific export format
    if (exportFormat) {
      // Logic to return standard JSON export that Flowise or LangGraph can consume
      return NextResponse.json({ message: 'Export logic not fully implemented' }, { status: 501 });
    }

    const blueprints = await Blueprint.find({ visibility: 'PUBLIC' })
      .sort({ createdAt: -1 })
      .limit(limit);

    return successResponse(blueprints);
  } catch (error) {
    return errorResponse('Failed to fetch blueprints', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.name);

    // Using a dummy ObjectId for placeholder
    const session = await auth();
    if (!session?.user?.id) return errorResponse('Unauthorized', null, 401);
    const dummyUserId = session.user.id; // Renamed for compatibility with existing code

    const newBlueprint = new Blueprint({
      ...body,
      slug,
      createdBy: dummyUserId,
      visibility: body.visibility || 'PUBLIC',
    });

    await newBlueprint.save();

    // Automatically index the new Blueprint into the Universal Knowledge Graph!
    GraphBuilder.indexBlueprint(newBlueprint).catch(console.error);

    return successResponse(newBlueprint, 201);
  } catch (error) {
    return errorResponse('Failed to create blueprint', error);
  }
}
