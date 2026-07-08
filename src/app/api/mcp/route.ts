import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { MCPWorkspace } from '@/models/MCPWorkspace';
import { MCPRelease } from '@/models/MCPRelease';
import { connectToDatabase } from '@/lib/db/mongoose';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { MCPValidator } from '@/lib/intelligence/mcp-validator';
import { SecurityScanner } from '@/lib/intelligence/security-scanner';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const workspaces = await MCPWorkspace.find({ visibility: 'PUBLIC' })
      .populate('activeReleaseId')
      .sort({ createdAt: -1 })
      .limit(limit);

    return successResponse(workspaces);
  } catch (error) {
    return errorResponse('Failed to fetch MCP workspaces', error);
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

    // Using a dummy ObjectId for placeholder

    // 1. Create Workspace
    const newWorkspace = new MCPWorkspace({
      name: safeData.name,
      slug,
      description: safeData.description,
      repository: body.repository,
      createdBy: userId,
      visibility: safeData.visibility || 'PUBLIC',
    });

    await newWorkspace.save();

    // 2. If a manifest is provided, publish an initial release
    if (safeData.manifest) {
      const validation = MCPValidator.validateManifest(body.manifest);
      const security = SecurityScanner.scanManifest(body.manifest);

      const newRelease = new MCPRelease({
        workspaceId: newWorkspace._id,
        version: '1.0.0',
        checksum: 'mock-sha-256-hash', // In reality, use crypto module
        manifest: body.manifest,
        publishedBy: userId,

        compatibilityScore: validation.compatibilityScore,
        documentationScore: validation.documentationScore,
        executionScore: validation.executionScore,
        securityScore: security.securityScore,
      });

      await newRelease.save();

      // Update Workspace
      newWorkspace.activeReleaseId = newRelease._id;
      newWorkspace.latestReleaseVersion = newRelease.version;
      await newWorkspace.save();

      // Index into Universal Graph
      GraphBuilder.indexMCPRelease(newWorkspace, newRelease).catch(console.error);
    }

    return successResponse(newWorkspace, 201);
  } catch (error) {
    return errorResponse('Failed to create MCP server', error);
  }
}
