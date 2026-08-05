import { MCPService } from '@/services/observatory';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 600; // 10 minutes ISR

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '8', 10);

    const servers = await MCPService.getLatestServers(Math.min(limit, 20));
    return successResponse(servers);
  } catch (error) {
    return errorResponse('Failed to fetch MCP servers', error);
  }
}
