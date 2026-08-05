import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';
import { z } from 'zod';

const schema = z.object({
  subscriptions: z
    .array(z.string().max(100))
    .min(1, 'Must provide at least one subscription')
    .max(50),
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

    const { subscriptions } = validated.data;

    const systemPrompt = `Act as an AI Subscription Optimizer. Analyze the provided list of AI tool subscriptions.
    Provide an optimization report answering:
    - Which subscriptions are redundant?
    - Which provide the best value?
    - Which can replace others?
    - Projected monthly and yearly savings if redundant ones are cancelled.
    Format your response clearly in Markdown.`;

    const provider = new GeminiProvider(env.GEMINI_API_KEY!);
    const result = await sendAIRequest({
      userId: 'anonymous',
      prompt: `Subscriptions: ${subscriptions.join(', ')}`,
      systemPrompt,
      provider,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
