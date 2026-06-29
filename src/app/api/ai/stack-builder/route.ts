// src/app/api/ai/stack-builder/route.ts

import { NextResponse } from 'next/server';
import { GeminiProvider } from '@/lib/ai/provider';
import { sendAIRequest } from '@/lib/ai/request';
import { env } from 'process';

/**
 * Expected payload from the frontend wizard.
 */
export interface StackBuilderPayload {
  role: string;
  industry: string;
  teamSize: number;
  budget: number; // monthly budget in USD
  goals: string[]; // free‑form goals
  experience: string; // "beginner" | "intermediate" | "expert"
  currentTools: string[]; // IDs or names of tools the user already uses
  privacy: string; // e.g., "high", "standard"
  preferredModels: string[]; // e.g., ["gemini", "claude"]
}

/**
 * Build a prompt using a simple template. In production we would load
 * versioned templates from a JSON file.
 */
function buildPrompt(payload: StackBuilderPayload): string {
  return `You are an AI productivity advisor. Based on the following user information, generate a recommended AI stack.

Role: ${payload.role}
Industry: ${payload.industry}
Team size: ${payload.teamSize}
Budget: $${payload.budget} per month
Experience level: ${payload.experience}
Current tools: ${payload.currentTools.join(', ') || 'none'}
Privacy requirements: ${payload.privacy}
Preferred models: ${payload.preferredModels.join(', ')}
Goals: ${payload.goals.join(', ')}

Provide the response as JSON with keys:
- recommendedTools (array of tool names with brief explanation)
- recommendedWorkflows (array of workflow titles)
- estimatedMonthlyCost (number)
- expectedHoursSaved (number)
- learningDifficulty (one of "easy", "moderate", "hard")
- implementationTime (in weeks)
- alternativeStacks (array of up to 2 alternative suggestions)
`;
}

export async function POST(request: Request) {
  try {
    const payload: StackBuilderPayload = await request.json();
    const prompt = buildPrompt(payload);
    const provider = new GeminiProvider(env.GEMINI_API_KEY!);
    const response = await sendAIRequest({
      userId: 'anonymous', // replace with real session user ID
      prompt,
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
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error('[AI Stack Builder] error', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
