import { NextResponse } from 'next/server';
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
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.name);
    const dummyUserId = '507f1f77bcf86cd799439011'; // Mock Auth

    // 1. Create Workspace
    const newWorkspace = new ModelWorkspace({
      type: body.type || 'LLM',
      name: body.name,
      slug,
      description: body.description,
      provider: body.provider,
      createdBy: dummyUserId,
      visibility: body.visibility || 'PUBLIC',
      pricingModel: body.pricingModel || 'PAY_AS_YOU_GO',
      latestDraft: body.draft || {},
    });

    await newWorkspace.save();

    // 2. Publish Release (if manifest provided)
    if (body.manifest) {
      const validation = ModelValidator.validateManifest(body.manifest);

      let benchmarkScores = body.benchmarks || [];
      const benchmarkData = BenchmarkEngine.normalizeScores(benchmarkScores);

      const newRelease = new ModelRelease({
        workspaceId: newWorkspace._id,
        version: '1.0.0',
        checksum: 'mock-sha-256-hash',
        manifest: body.manifest,
        benchmarkScores,
        publishedBy: dummyUserId,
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
