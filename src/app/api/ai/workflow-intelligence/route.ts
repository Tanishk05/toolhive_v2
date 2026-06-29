import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';

export async function POST(req: Request) {
  try {
    const { goal } = await req.json();

    const prompt = `Act as an AI Workflow Analyst. A user wants to accomplish the following goal: "${goal}"
    Analyze and rank the best possible workflows to achieve this. Address:
    - Fastest workflow
    - Cheapest workflow
    - Highest quality workflow
    - Best for beginners
    - Enterprise / Scalable workflow
    Provide the response formatted in Markdown, highlighting ROI and complexity for each.`;

    const provider = new GeminiProvider(env.GEMINI_API_KEY!);
    const result = await sendAIRequest({
      userId: 'anonymous',
      prompt,
      provider,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
