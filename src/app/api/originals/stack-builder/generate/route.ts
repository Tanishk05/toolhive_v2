import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { StackBuilderEngine } from '@/lib/originals/StackBuilderEngine';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const { inputs, userId } = body;

    if (!inputs) {
      return NextResponse.json({ success: false, error: 'Inputs are required.' }, { status: 400 });
    }

    const engine = new StackBuilderEngine();
    const stackId = await engine.generateStack(inputs, userId);

    return successResponse({
      success: true,
      stackId,
      message: 'AI Stack generated successfully. Redirecting to results...',
    });
  } catch (error) {
    return errorResponse('Failed to generate AI stack', error);
  }
}
