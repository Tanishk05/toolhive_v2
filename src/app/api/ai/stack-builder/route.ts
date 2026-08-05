// src/app/api/ai/stack-builder/route.ts

import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { sendAIRequest } from '@/lib/ai/request';
import { env } from 'process';
import { z } from 'zod';
import { logger } from '@/lib/observability/logger';
import { connectToDatabase } from '@/lib/db/mongoose';
import { UserActivity } from '@/models/interactions';
import { auth } from '@/auth';

const schema = z.object({
  role: z.string().min(2, 'Role must be at least 2 characters').max(100),
  industry: z.string().min(2, 'Industry must be at least 2 characters').max(100),
  teamSize: z.number().min(1).max(100000),
  budget: z.number().min(0).max(1000000),
  goals: z.array(z.string().max(200)),
  experience: z.enum(['beginner', 'intermediate', 'expert']),
  currentTools: z.array(z.string().max(100)),
  privacy: z.string().max(50),
  preferredModels: z.array(z.string().max(50)),
});

function buildPrompt(payload: z.infer<typeof schema>): string {
  return `User Profile:
Industry: ${payload.industry}
Team size: ${payload.teamSize}
Budget: $${payload.budget} per month
Experience level: ${payload.experience}
Current tools: ${payload.currentTools.join(', ') || 'none'}
Privacy requirements: ${payload.privacy}
Preferred models: ${payload.preferredModels.join(', ')}
Goals: ${payload.goals.join(', ')}`;
}

const systemPrompt = `You are an AI productivity advisor. Generate a recommended AI stack.
Provide the response strictly as valid JSON with no markdown formatting.
JSON keys must be:
- recommendedTools (array of tool names with brief explanation)
- recommendedWorkflows (array of workflow titles)
- estimatedMonthlyCost (number)
- expectedHoursSaved (number)
- learningDifficulty (one of "easy", "moderate", "hard")
- implementationTime (in weeks)
- alternativeStacks (array of up to 2 alternative suggestions)`;

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const validated = schema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.issues[0].message },
        { status: 400 }
      );
    }

    const payload = validated.data;
    const prompt = buildPrompt(payload);
    const provider = new GeminiProvider(env.GEMINI_API_KEY!);

    const session = await auth();
    const userId = session?.user?.id || 'anonymous';

    const response = await sendAIRequest({
      userId,
      prompt,
      systemPrompt,
      provider,
    });
    // Assume the provider returns JSON string; parse safely.
    let data: any;
    try {
      data = JSON.parse(response);
    } catch {
      // Fallback: return raw text if JSON parsing fails.
      data = { raw: response };
    }
    // Persist generation history
    await UserActivity.create({
      userId,
      action: 'GENERATED_STACK',
      metadata: { payload, generatedData: data },
    });

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    logger.error('AI Stack Builder Error', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
