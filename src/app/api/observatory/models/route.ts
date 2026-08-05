import { HuggingFaceService } from '@/services/observatory';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 1800; // 30 minutes ISR

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '12', 10);

    const models = await HuggingFaceService.getTrendingModels(Math.min(limit, 30));
    return successResponse(models);
  } catch (error) {
    return errorResponse('Failed to fetch trending models', error);
  }
}
