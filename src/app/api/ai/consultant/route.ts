// src/app/api/ai/consultant/route.ts

import { google } from '@ai-sdk/google';
import { streamText } from 'ai';
import { env } from 'process';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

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
    console.error('[AI Consultant Route Error]', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
