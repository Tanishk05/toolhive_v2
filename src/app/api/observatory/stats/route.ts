import { StatsService } from '@/services/observatory';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // 5 minutes ISR

export async function GET() {
  try {
    const stats = await StatsService.getStats();
    return successResponse(stats);
  } catch (error) {
    return errorResponse('Failed to fetch observatory stats', error);
  }
}
