import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AnalyticsEngine } from '@/lib/analytics/AnalyticsEngine';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const engine = new AnalyticsEngine();

    // In a real scenario, this endpoint might take parameters to select what metrics to fetch.
    // For this architectural demonstration, we fetch high-level system trends.
    const trendingCategories = await engine.getTrendingCategories();

    // Prepare response payload
    const data = {
      trendingCategories,
      metricsSnapshot: {
        timestamp: new Date().toISOString(),
        description: 'Global ecosystem trends over the last 7 days.',
      },
    };

    return successResponse(data);
  } catch (error) {
    return errorResponse('Failed to fetch analytics trends', error);
  }
}
