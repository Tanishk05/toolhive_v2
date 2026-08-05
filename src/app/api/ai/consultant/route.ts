// src/app/api/ai/consultant/route.ts

import { google } from '@ai-sdk/google';
import { streamText } from 'ai';
import { env } from 'process';
import { z } from 'zod';
import { logger } from '@/lib/observability/logger';

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant', 'system']),
        content: z.string(),
      })
    )
    .min(1, 'Messages cannot be empty'),
});

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = schema.safeParse(body);

    if (!validated.success) {
      return new Response(JSON.stringify({ error: validated.error.issues[0].message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { messages } = validated.data;

    const result = await streamText({
      model: google('gemini-1.5-pro'),
      system: `You are an expert AI Productivity Consultant for ToolHive.
      Do not simply list tools. Always focus on the user's problem.
      Provide a personalized, step-by-step implementation plan.
      Discuss the Estimated ROI, Time saved, Monthly cost, and Alternative strategies.
      Explain WHY you are recommending a specific stack.`,
      messages,
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    logger.error('AI Consultant Route Error', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
