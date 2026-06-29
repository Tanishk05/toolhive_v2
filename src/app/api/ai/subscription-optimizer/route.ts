import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';

export async function POST(req: Request) {
  try {
    const { subscriptions } = await req.json();

    const prompt = `Analyze this list of AI tool subscriptions: ${subscriptions.join(', ')}.
    Provide an optimization report answering:
    - Which subscriptions are redundant?
    - Which provide the best value?
    - Which can replace others?
    - Projected monthly and yearly savings if redundant ones are cancelled.
    Format your response clearly.`;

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
