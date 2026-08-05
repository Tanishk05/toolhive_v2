import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { StackBuilderEngine } from '@/lib/originals/StackBuilderEngine';
import { successResponse, errorResponse } from '@/lib/api-response';
import { auth } from '@/auth';
import { consumeUsage } from '@/lib/studio/studio-usage';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const body = await request.json();
    const { inputs } = body; // Intentionally ignoring client userId

    if (!inputs) {
      return NextResponse.json({ success: false, error: 'Inputs are required.' }, { status: 400 });
    }

    // Try to consume a trial before generating
    const consumed = await consumeUsage(session.user.id, 'ai-stack-builder');
    if (!consumed) {
      return NextResponse.json(
        { error: 'Free trials exhausted. Please upgrade to Pro.' },
        { status: 403 }
      );
    }

    const engine = new StackBuilderEngine();
    const stackId = await engine.generateStack(inputs, session.user.id);

    return successResponse({
      success: true,
      stackId,
      message: 'AI Stack generated successfully. Redirecting to results...',
    });
  } catch (error) {
    return errorResponse('Failed to generate AI stack', error);
  }
}
