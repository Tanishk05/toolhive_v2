import { NextResponse } from 'next/server';

export async function GET() {
  // In production, this would query the BullMQ background job results or Redis cache.
  // The score represents an AI-calculated metric based on user activity.
  const dynamicScore = Math.floor(Math.random() * 30) + 65; // Returns 65 - 94

  return NextResponse.json({ success: true, score: dynamicScore });
}
