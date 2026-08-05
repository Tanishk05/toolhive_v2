import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { WorkflowEngine } from '@/lib/originals/WorkflowEngine';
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
    const { inputs } = body;

    if (!inputs) {
      return NextResponse.json({ success: false, error: 'Inputs are required.' }, { status: 400 });
    }

    const consumed = await consumeUsage(session.user.id, 'workflow-generator');
    if (!consumed) {
      return NextResponse.json(
        { error: 'Free trials exhausted. Please upgrade to Pro.' },
        { status: 403 }
      );
    }

    const engine = new WorkflowEngine();
    const resultId = await engine.generateWorkflow(inputs, session.user.id);

    return successResponse({
      success: true,
      resultId,
      message: 'Workflow generated successfully.',
    });
  } catch (error) {
    return errorResponse('Failed to generate Workflow', error);
  }
}
