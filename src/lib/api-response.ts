// src/lib/api-response.ts
import { NextResponse } from 'next/server';
import { logger } from './logger';
import { nanoid } from 'nanoid';

export function successResponse(data: any, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, error?: any, status = 500) {
  const traceId = nanoid(10);

  logger.error(message, error, { traceId, status });

  return NextResponse.json(
    {
      success: false,
      error: message,
      code: status,
      traceId,
    },
    { status }
  );
}
