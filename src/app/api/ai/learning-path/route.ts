import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';

export async function POST(req: Request) {
  try {
    const { role, level, goal } = await req.json();

    const prompt = `You are an expert AI educator. Create a personalized 30-Day Learning Plan for a user with the following profile:
    Role: ${role}
    Skill Level: ${level}
    Goal: ${goal}

    The learning plan must include:
    - Weekly Goals
    - Recommended Articles/Resources
    - Hands-on Exercises
    - Certification Suggestions
    - Progress Tracking tips
    Format the output elegantly in Markdown.`;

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
