import { CompaniesService } from '@/services/observatory';
import { successResponse, errorResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';
export const revalidate = 1800; // 30 minutes ISR

export async function GET() {
  try {
    const companies = await CompaniesService.getTrackedCompanies();
    return successResponse(companies);
  } catch (error) {
    return errorResponse('Failed to fetch tracked companies', error);
  }
}
