import { connectToDatabase } from '@/lib/db/mongoose';
import { SecurityAdvisory } from '@/models/SecurityAdvisory';
import { SecurityService } from '@/services/observatory';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 600; // 10 minutes ISR

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const advisories = await SecurityService.getAdvisories(Math.min(limit, 25));
    return successResponse(advisories);
  } catch (error) {
    return errorResponse('Failed to fetch security advisories', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.title) + '-' + Math.random().toString(36).substring(2, 8);

    const advisory = new SecurityAdvisory({
      cveId: body.cveId,
      title: body.title,
      slug,
      description: body.description,
      severity: body.severity,
      affectedEntities: body.affectedEntities || [],
      patchUrl: body.patchUrl,
      referenceUrls: body.referenceUrls || [],
      publishedAt: body.publishedAt || new Date(),
    });

    await advisory.save();

    GraphBuilder.indexSecurityAdvisory(advisory).catch(console.error);

    return successResponse(advisory, 201);
  } catch (error) {
    return errorResponse('Failed to create security advisory', error);
  }
}
