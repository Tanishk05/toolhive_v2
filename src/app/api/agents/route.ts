import { NextResponse } from 'next/server';
import { Agent } from '@/models/Agent';
import { connectToDatabase } from '@/lib/db/mongoose';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const framework = searchParams.get('framework');

    const query: any = { status: 'PUBLISHED' };
    if (framework) {
      query.framework = framework;
    }

    const agents = await Agent.find(query).sort({ rating: -1, downloads: -1 }).limit(limit);

    return successResponse(agents);
  } catch (error) {
    return errorResponse('Failed to fetch agents', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.name);

    // In a real app we'd attach the user ID from Auth.js session here
    // const session = await auth();
    // const userId = session?.user?.id;

    // Using a dummy ObjectId for placeholder since Auth isn't strictly enforced in this mock
    const dummyUserId = '507f1f77bcf86cd799439011';

    const newAgent = new Agent({
      ...body,
      slug,
      createdBy: dummyUserId,
      status: 'PUBLISHED', // Auto-publishing for demo
    });

    await newAgent.save();

    // Automatically index the new Agent into the Universal Knowledge Graph!
    GraphBuilder.indexAgent(newAgent).catch(console.error);

    return successResponse(newAgent, 201);
  } catch (error) {
    return errorResponse('Failed to create agent', error);
  }
}
