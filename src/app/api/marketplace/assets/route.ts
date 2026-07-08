import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { MarketplaceAsset } from '@/models/MarketplaceAsset';
import { successResponse, errorResponse } from '@/lib/api-response';
import mongoose from 'mongoose';

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const toolId = searchParams.get('toolId');
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const query: any = { status: 'PUBLISHED' };

    if (type) {
      query.type = type.toUpperCase();
    }

    if (toolId && mongoose.Types.ObjectId.isValid(toolId)) {
      query.supportedToolIds = new mongoose.Types.ObjectId(toolId);
    }

    const assets = await MarketplaceAsset.find(query)
      .sort({ popularity: -1, downloads: -1 })
      .limit(limit)
      .lean()
      .exec();

    return successResponse({
      count: assets.length,
      assets,
    });
  } catch (error) {
    return errorResponse('Failed to fetch marketplace assets', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // In production, validate user auth and role
    const { authorId, title, slug, description, type, license, tags, pricingModel, priceCents } =
      body;

    if (!authorId || !title || !slug || !type) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const newAsset = new MarketplaceAsset({
      title,
      slug,
      description,
      type,
      authorId,
      license: license || 'MIT',
      tags: tags || [],
      pricingModel: pricingModel || 'FREE',
      priceCents: priceCents || 0,
      status: 'DRAFT',
    });

    // We can conditionally attach polymorphic details from body here
    if (type === 'PROMPT_PACK' && body.promptDetails) {
      newAsset.promptDetails = body.promptDetails;
    } else if (type === 'WORKFLOW_TEMPLATE' && body.workflowDetails) {
      newAsset.workflowDetails = body.workflowDetails;
    } else if (type === 'MCP_SERVER' && body.mcpDetails) {
      newAsset.mcpDetails = body.mcpDetails;
    }

    await newAsset.save();

    return successResponse({ success: true, assetId: newAsset._id });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'An asset with this slug already exists.' },
        { status: 409 }
      );
    }
    return errorResponse('Failed to create draft asset', error);
  }
}
