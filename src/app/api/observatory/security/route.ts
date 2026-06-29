import { connectToDatabase } from '@/lib/db/mongoose';
import { SecurityAdvisory } from '@/models/SecurityAdvisory';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const severity = searchParams.get('severity');

    const query: any = { status: 'ACTIVE' };
    if (severity) query.severity = severity;

    const advisories = await SecurityAdvisory.find(query).sort({ publishedAt: -1 }).limit(limit);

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
