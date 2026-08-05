import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getUsage } from '@/lib/studio/studio-usage';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const toolId = searchParams.get('toolId');

    if (!toolId) {
      return NextResponse.json({ error: 'toolId is required' }, { status: 400 });
    }

    const usage = await getUsage(session.user.id, toolId);

    return NextResponse.json(usage);
  } catch (error) {
    console.error('Failed to get usage:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
