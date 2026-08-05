import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ProjectVersion } from '@/models/ProjectVersion';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const versions = await ProjectVersion.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({ versions });
  } catch (error) {
    console.error('Failed to get versions:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, version, state, nodes, metrics } = body;

    if (!state) {
      return NextResponse.json({ error: 'State is required' }, { status: 400 });
    }

    await connectToDatabase();

    const newVersion = await ProjectVersion.create({
      userId: session.user.id,
      title: title || 'Draft Architecture',
      version: version || `V1.${Math.floor(Math.random() * 100)}`,
      state,
      nodes: nodes || [],
      metrics: metrics || {},
    });

    return NextResponse.json({ success: true, version: newVersion });
  } catch (error) {
    console.error('Failed to save version:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
