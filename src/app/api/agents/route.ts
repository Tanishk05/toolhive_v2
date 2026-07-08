import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { Agent } from '@/models/Agent';
import { connectToDatabase } from '@/lib/db/mongoose';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';
import { sanitizePayload } from '@/lib/security/xss';
import { auditLogger } from '@/lib/security/audit';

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
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = session.user.id;
    await connectToDatabase();
    const body = await request.json();
    const { _id, createdBy, status, rating, downloads, role, ...unsafeData } = body;

    // Sanitize any potentially malicious rich text/markdown inputs
    const safeData = sanitizePayload(unsafeData, ['description', 'framework']);

    const slug = slugify(body.name);

    const newAgent = new Agent({
      ...safeData,
      slug,
      createdBy: userId,
      status: 'PUBLISHED', // Auto-publishing for demo
    });

    await newAgent.save();

    // Automatically index the new Agent into the Universal Knowledge Graph!
    GraphBuilder.indexAgent(newAgent).catch(console.error);

    await auditLogger.log({
      actorId: userId,
      action: 'CREATED',
      targetEntityId: newAgent._id.toString(),
      targetEntityType: 'AGENT',
      ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
    });

    return successResponse(newAgent, 201);
  } catch (error) {
    return errorResponse('Failed to create agent', error);
  }
}
