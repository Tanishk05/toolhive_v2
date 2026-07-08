import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ModelWorkspace } from '@/models/ModelWorkspace';
import { ModelRelease } from '@/models/ModelRelease';
import { ModelValidator } from '@/lib/intelligence/model-validator';
import { BenchmarkEngine } from '@/lib/intelligence/benchmark-engine';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const type = searchParams.get('type');
    const provider = searchParams.get('provider');

    const query: any = { visibility: 'PUBLIC' };
    if (type) query.type = type;
    if (provider) query.provider = provider;

    const models = await ModelWorkspace.find(query)
      .populate('activeReleaseId')
      .sort({ createdAt: -1 })
      .limit(limit);

    return successResponse(models);
  } catch (error) {
    return errorResponse('Failed to fetch models', error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = session.user.id;
    await connectToDatabase();
    const body = await request.json();
    const { _id, createdBy, status, role, ...safeData } = body;

    const slug = slugify(body.name);

    // 1. Create Workspace
    const newWorkspace = new ModelWorkspace({
      type: safeData.type || 'LLM',
      name: safeData.name,
      slug,
      description: safeData.description,
      provider: safeData.provider,
      createdBy: userId,
      visibility: safeData.visibility || 'PUBLIC',
      pricingModel: safeData.pricingModel || 'PAY_AS_YOU_GO',
      latestDraft: safeData.draft || {},
    });

    await newWorkspace.save();

    // 2. Publish Release (if manifest provided)
    if (safeData.manifest) {
      const validation = ModelValidator.validateManifest(body.manifest);

      let benchmarkScores = safeData.benchmarks || [];
      const benchmarkData = BenchmarkEngine.normalizeScores(benchmarkScores);

      const newRelease = new ModelRelease({
        workspaceId: newWorkspace._id,
        version: '1.0.0',
        checksum: 'mock-sha-256-hash',
        manifest: body.manifest,
        benchmarkScores,
        publishedBy: userId,
        documentationScore: validation.documentationScore,
        compatibilityScore: validation.compatibilityScore,
        overallScore: validation.overallScore, // Simplified for mock
      });

      await newRelease.save();

      newWorkspace.activeReleaseId = newRelease._id;
      newWorkspace.latestReleaseVersion = newRelease.version;
      await newWorkspace.save();

      // Index to graph
      GraphBuilder.indexModelRelease(newWorkspace, newRelease).catch(console.error);
    }

    return successResponse(newWorkspace, 201);
  } catch (error) {
    return errorResponse('Failed to create model', error);
  }
}
