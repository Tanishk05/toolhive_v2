import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class APIError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export const apiResponse = {
  success: (data: any = null, message: string = 'Success', metadata: any = {}) => {
    return NextResponse.json({ success: true, message, data, metadata }, { status: 200 });
  },

  paginated: (data: any[], pagination: any, message: string = 'Success', metadata: any = {}) => {
    return NextResponse.json(
      {
        success: true,
        message,
        data,
        pagination,
        metadata: { timestamp: new Date().toISOString(), ...metadata },
      },
      { status: 200 }
    );
  },

  created: (data: any = null, message: string = 'Created successfully') => {
    return NextResponse.json({ success: true, message, data }, { status: 201 });
  },

  badRequest: (message: string = 'Bad request', errors: any = null) => {
    return NextResponse.json(
      { success: false, error: 'BAD_REQUEST', message, errors },
      { status: 400 }
    );
  },

  unauthorized: (message: string = 'Unauthorized') => {
    return NextResponse.json({ success: false, error: 'UNAUTHORIZED', message }, { status: 401 });
  },

  forbidden: (message: string = 'Forbidden') => {
    return NextResponse.json({ success: false, error: 'FORBIDDEN', message }, { status: 403 });
  },

  notFound: (message: string = 'Not found') => {
    return NextResponse.json({ success: false, error: 'NOT_FOUND', message }, { status: 404 });
  },

  conflict: (message: string = 'Conflict') => {
    return NextResponse.json({ success: false, error: 'CONFLICT', message }, { status: 409 });
  },

  tooManyRequests: (message: string = 'Too many requests') => {
    return NextResponse.json({ success: false, error: 'RATE_LIMITED', message }, { status: 429 });
  },

  serverError: (error: unknown, message: string = 'Internal server error') => {
    console.error('[SERVER_ERROR]', error);

    if (error instanceof ZodError) {
      return apiResponse.badRequest('Validation failed', error.format());
    }

    if (error instanceof APIError) {
      return NextResponse.json(
        { success: false, error: error.code || 'API_ERROR', message: error.message },
        { status: error.statusCode }
      );
    }

    if ((error as any)?.code === 11000) {
      return apiResponse.conflict('Resource already exists or duplicate key error');
    }

    return NextResponse.json(
      { success: false, error: 'INTERNAL_SERVER_ERROR', message },
      { status: 500 }
    );
  },
};
