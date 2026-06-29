import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { PromptWorkspace } from '@/models/PromptWorkspace';
import { PromptRelease } from '@/models/PromptRelease';
import { PromptValidator } from '@/lib/intelligence/prompt-validator';
import { PromptCompiler } from '@/lib/intelligence/prompt-compiler';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const type = searchParams.get('type');

    const query: any = { visibility: 'PUBLIC' };
    if (type) query.type = type;

    const prompts = await PromptWorkspace.find(query)
      .populate('activeReleaseId')
      .sort({ createdAt: -1 })
      .limit(limit);

    return successResponse(prompts);
  } catch (error) {
    return errorResponse('Failed to fetch prompts', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.title);
    const dummyUserId = '507f1f77bcf86cd799439011'; // Mock Auth

    // 1. Create Workspace
    const newWorkspace = new PromptWorkspace({
      type: body.type || 'PROMPT',
      title: body.title,
      slug,
      description: body.description,
      category: body.category,
      createdBy: dummyUserId,
      visibility: body.visibility || 'PUBLIC',
      latestDraft: body.draft || {},
    });

    await newWorkspace.save();

    // 2. Publish Release (if manifest provided)
    if (body.manifest) {
      const validation = PromptValidator.validateManifest(body.manifest);
      const executionGraph = PromptCompiler.compileToExecutionManifest(body.manifest);

      const newRelease = new PromptRelease({
        workspaceId: newWorkspace._id,
        version: '1.0.0',
        checksum: 'mock-sha-256-hash',
        manifest: body.manifest,
        executionManifest: executionGraph,
        publishedBy: dummyUserId,
        qualityScore: validation.qualityScore,
        optimizationScore: validation.optimizationScore,
      });

      await newRelease.save();

      newWorkspace.activeReleaseId = newRelease._id;
      newWorkspace.latestReleaseVersion = newRelease.version;
      await newWorkspace.save();

      // Index to graph
      GraphBuilder.indexPromptRelease(newWorkspace, newRelease).catch(console.error);
    }

    return successResponse(newWorkspace, 201);
  } catch (error) {
    return errorResponse('Failed to create prompt', error);
  }
}
