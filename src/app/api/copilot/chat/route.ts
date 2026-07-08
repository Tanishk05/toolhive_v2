import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ToolHiveRAG } from '@/lib/ai/ToolHiveRAG';
import { EventBus } from '@/lib/events/EventBus';
import { errorResponse } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const { query, stream = false, sessionId = 'anonymous' } = body;

    if (!query) {
      return NextResponse.json({ success: false, error: 'Query is required.' }, { status: 400 });
    }

    const rag = new ToolHiveRAG();

    // Execute the RAG Pipeline
    const response = await rag.processQuery(query, { stream });

    // Fire telemetry event (handled entirely async)
    EventBus.publish('copilot.query_executed', {
      sessionId,
      query,
      latencyMs: response.latencyMs,
      citationCount: response.citations.length,
      timestamp: new Date(),
    });

    if (stream && response.answer instanceof ReadableStream) {
      // Return Streaming Response
      return new NextResponse(response.answer, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          // Note: In production we'd want to inject citations into the stream chunks
          // or pass them via custom headers, but for this architecture we'll attach via headers
          'X-Copilot-Citations': JSON.stringify(response.citations),
        },
      });
    }

    // Return Synchronous Response
    return NextResponse.json({
      success: true,
      answer: response.answer,
      citations: response.citations,
      latencyMs: response.latencyMs,
    });
  } catch (error) {
    return errorResponse('Failed to process copilot query', error);
  }
}
