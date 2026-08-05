import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { env } from 'process';
import { sendAIRequest } from '@/lib/ai/request';
import { z } from 'zod';

const schema = z.object({
  role: z.string().min(2, 'Role must be at least 2 characters').max(100),
  level: z.enum(['beginner', 'intermediate', 'expert']),
  goal: z.string().min(5, 'Goal must be at least 5 characters').max(500),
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

    const { role, level, goal } = validated.data;

    const systemPrompt = `You are an expert AI educator. Create a personalized 30-Day Learning Plan for a user with the provided profile.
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
      prompt: `Role: ${role}\nSkill Level: ${level}\nGoal: ${goal}`,
      systemPrompt,
      provider,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
