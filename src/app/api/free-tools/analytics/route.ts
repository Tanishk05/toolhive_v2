import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/free-tools/analytics — Track tool usage events
 *
 * Events are fire-and-forget from the client via navigator.sendBeacon.
 * In a production system, these would be piped to an analytics service.
 * For now, we log them for future integration.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event, toolSlug, metadata } = body;

    const validEvents = [
      'tool_open',
      'tool_generate',
      'tool_copy',
      'tool_favorite',
      'tool_collection_add',
      'tool_share',
    ];

    if (!event || !validEvents.includes(event)) {
      return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
    }

    if (!toolSlug || typeof toolSlug !== 'string') {
      return NextResponse.json({ error: 'Invalid tool slug' }, { status: 400 });
    }

    // Log the event (future: pipe to analytics DB/service)
    console.log(`[FreeToolAnalytics] ${event} | ${toolSlug}`, metadata || '');

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
