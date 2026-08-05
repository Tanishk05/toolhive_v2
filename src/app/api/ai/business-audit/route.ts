import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';
import { z } from 'zod';

const schema = z.object({
  description: z.string().min(10, 'Description must be at least 10 characters long').max(5000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = schema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.issues[0].message },
        { status: 400 }
      );
    }

    const { description } = validated.data;

    const systemPrompt = `You are a high-level enterprise AI consultant. Generate a detailed AI Business Audit report that includes:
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
      prompt: `Based on the following business description: "${description}"`,
      systemPrompt,
      provider,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
