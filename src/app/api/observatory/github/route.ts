import { GitHubService } from '@/services/observatory';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 900; // 15 minutes ISR

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const repos = await GitHubService.getTrendingRepos(Math.min(limit, 25));
    return successResponse(repos);
  } catch (error) {
    return errorResponse('Failed to fetch trending repositories', error);
  }
}
