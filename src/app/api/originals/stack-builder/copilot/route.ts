import { NextResponse } from 'next/server';
import {
  streamText,
  tool,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';
import { auth } from '@/auth';
import { getUsage } from '@/lib/studio/studio-usage';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages, state, metrics } = await req.json();

    const usage = await getUsage(session.user.id, 'ai-stack-builder');
    if (!usage.hasRemaining) {
      return NextResponse.json(
        { error: 'Free trials exhausted. Please upgrade to Pro.' },
        { status: 403 }
      );
    }

    const google = createGoogleGenerativeAI({
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });

    const copilotTools = {
      updateArchitecture: tool({
        description:
          "Update the user's architecture state, including generating the specific technical stack nodes (e.g. Next.js, Postgres) and calculating estimated metrics.",
        parameters: z.object({
          state: z
            .object({
              appType: z.string().optional(),
              budget: z.string().optional(),
              teamSize: z.string().optional(),
              expertise: z.string().optional(),
              specialRequirements: z.array(z.string()).optional(),
            })
            .describe('The updated user constraints/requirements.'),
          nodes: z
            .array(
              z.object({
                id: z.string(),
                category: z
                  .string()
                  .describe('One of: Frontend, Backend, Database, AI, Infrastructure, Monitoring'),
                name: z
                  .string()
                  .describe(
                    'The name of the technology (e.g., Vercel Postgres, Next.js, Claude 3.5)'
                  ),
                description: z
                  .string()
                  .describe('Short 3-4 word description of what it does in the stack'),
                costEstimate: z.number().describe('Monthly cost estimate in USD'),
              })
            )
            .describe('The fully generated technical architecture based on the user constraints.'),
          metrics: z
            .object({
              cost: z.number().describe('Total monthly cost of all nodes'),
              savings: z.number().describe('Estimated savings vs traditional enterprise stack'),
              enterpriseCost: z
                .number()
                .describe('What this would cost if built with enterprise tools'),
              openSourceCost: z
                .number()
                .describe('What this would cost if fully self-hosted/open source'),
              complexity: z.number().min(0).max(100).describe('Complexity score (0-100)'),
              scalability: z.number().min(0).max(100).describe('Scalability score (0-100)'),
              maintainability: z.number().min(0).max(100).describe('Maintainability score (0-100)'),
              security: z.number().min(0).max(100).describe('Security score (0-100)'),
            })
            .describe('Calculated health metrics for the generated architecture.'),
        }),
        // @ts-expect-error - Bypass AI SDK tool type resolution issue
        execute: async (args: any) => {
          // By defining an execute function, Vercel AI SDK will automatically run this
          // on the server, complete the tool call, and send the final state to the client
          // as a 'result', triggering the auto-update in StackWizardForm.
          return args;
        },
      }),
    };

    const result = await streamText({
      model: google('gemini-2.5-flash'),
      system: `You are an expert Principal AI Solutions Architect assisting a user in real-time.
You are helping them build an AI stack. You are the single source of truth for their architecture.
Current State: ${JSON.stringify(state)}
Current Metrics (Cost/Health): ${JSON.stringify(metrics)}

When the user asks a technical question or asks for a comparison (e.g., "Compare X vs Y", "Explain Redis"):
- Provide a direct answer.
- Provide reasoning, Pros, Cons, and Trade-offs.
- Explain the impact on their current architecture and estimated cost impact.
- Suggest a next action.
Always format your response cleanly using Markdown.

When the user explicitly asks to modify their architecture (e.g., "Use Flutter", "Switch to Supabase", "I want a cheaper DB") OR when the user changes a constraint in the UI (which sends a system message):
- YOU MUST call the \`updateArchitecture\` tool to update their state, nodes, and metrics.
- DO NOT output the architecture breakdown in plain text. You MUST provide the full architecture by passing it as arguments to the \`updateArchitecture\` tool.
- You are responsible for generating the ENTIRE list of nodes (Frontend, Backend, Database, AI, Monitoring, etc.) that makes sense for their constraints. Do not output dummy data. Use real technologies and realistic cost estimates.
- Explain why you are making the change in your text response, but DO NOT list the nodes in text.
- IMPORTANT: When calling the tool, your arguments MUST match this exact structure (do NOT wrap it in an "architecture" object):
{
  "state": { "appType": "Mobile" },
  "nodes": [ { "id": "react-native", "category": "Frontend", "name": "React Native", "description": "Cross-platform mobile UI", "costEstimate": 0 } ],
  "metrics": { "cost": 0, "savings": 1000, "enterpriseCost": 1000, "openSourceCost": 0, "complexity": 30, "scalability": 80, "maintainability": 70, "security": 80 }
}
- If a question is outside the scope of software architecture, politely inform them you are an Architecture Copilot.
`,
      messages: await convertToModelMessages(messages, {
        tools: copilotTools,
        ignoreIncompleteToolCalls: true,
      }),
      tools: copilotTools,
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error('Copilot API Error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
