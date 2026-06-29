import { NextResponse } from 'next/server';
import { generateRecommendations } from '@/lib/ai/recommendationEngine';

export async function GET() {
  try {
    // Generate feed items based on an anonymous/demo profile for now
    const items = await generateRecommendations({
      id: 'anon',
      role: 'Product Manager',
      industry: 'SaaS',
      currentTools: ['Slack', 'Figma'],
    });

    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
