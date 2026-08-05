import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';
import { z } from 'zod';

const schema = z.object({
  goal: z.string().min(5, 'Goal must be at least 5 characters').max(1000),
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

    const { goal } = validated.data;

    const systemPrompt = `Act as an AI Workflow Analyst. Analyze and rank the best possible workflows to achieve the user's goal. Address:
    - Fastest workflow
    - Cheapest workflow
    - Highest quality workflow
    - Best for beginners
    - Enterprise / Scalable workflow
    Provide the response formatted in Markdown, highlighting ROI and complexity for each.`;

    const provider = new GeminiProvider(env.GEMINI_API_KEY!);
    const result = await sendAIRequest({
      userId: 'anonymous',
      prompt: `User's Goal: "${goal}"`,
      systemPrompt,
      provider,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
