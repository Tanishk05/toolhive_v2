import { ResearchService } from '@/services/observatory';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // 1 hour ISR

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const papers = await ResearchService.getLatestPapers(Math.min(limit, 30));
    return successResponse(papers);
  } catch (error) {
    return errorResponse('Failed to fetch research papers', error);
  }
}
