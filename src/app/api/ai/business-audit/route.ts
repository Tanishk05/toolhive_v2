import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';

export async function POST(req: Request) {
  try {
    const { description } = await req.json();

    const prompt = `You are a high-level enterprise AI consultant. Based on the following business description: "${description}"
    Generate a detailed AI Business Audit report that includes:
    1. Department Analysis
    2. Manual Work Detection
    3. Automation Opportunities
    4. Recommended AI Stack
    5. Implementation Roadmap (Priority order)
    6. Estimated Annual Savings & Budget Estimate
    Format the report nicely in Markdown.`;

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
