import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { SyncQueue } from '@/models/SyncQueue';
import { DeviceSession } from '@/models/DeviceSession';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId');
    const lastSyncToken = searchParams.get('lastSyncToken');

    const sessionAuth = await auth();
    if (!sessionAuth?.user?.id) return errorResponse('Unauthorized', null, 401);
    const dummyUserId = sessionAuth.user.id;

    if (!deviceId) return errorResponse('deviceId is required', null, 400);

    // Verify Session
    const session = await DeviceSession.findOne({ deviceId, userId: dummyUserId });
    if (!session) return errorResponse('Unauthorized device', null, 401);

    // Fetch delta updates (e.g. queue items created AFTER lastSyncToken date)
    const query: any = { userId: dummyUserId, status: 'PENDING' };
    if (lastSyncToken) {
      query.timestamp = { $gt: new Date(parseInt(lastSyncToken)) };
    }

    const pendingSyncs = await SyncQueue.find(query).sort({ timestamp: 1 });

    // Update Session token
    const newSyncToken = Date.now().toString();
    session.lastSyncToken = newSyncToken;
    session.lastSeenAt = new Date();
    await session.save();

    return successResponse({
      syncToken: newSyncToken,
      updates: pendingSyncs,
    });
  } catch (error) {
    return errorResponse('Sync failed', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const sessionAuth = await auth();
    if (!sessionAuth?.user?.id) return errorResponse('Unauthorized', null, 401);
    const dummyUserId = sessionAuth.user.id; // Renamed for compatibility with existing code

    if (!body.deviceId || !body.mutations || !Array.isArray(body.mutations)) {
      return errorResponse('Invalid sync payload', null, 400);
    }

    const session = await DeviceSession.findOne({ deviceId: body.deviceId, userId: dummyUserId });
    if (!session) return errorResponse('Unauthorized device', null, 401);

    const insertedQueues = [];

    // Process incoming offline mutations
    for (const mutation of body.mutations) {
      const q = new SyncQueue({
        userId: dummyUserId,
        deviceId: body.deviceId,
        action: mutation.action,
        targetType: mutation.targetType,
        targetId: mutation.targetId,
        payload: mutation.payload,
        status: 'PENDING',
        timestamp: new Date(mutation.timestamp || Date.now()),
      });
      await q.save();
      insertedQueues.push(q);
    }

    return successResponse({ processed: insertedQueues.length }, 201);
  } catch (error) {
    return errorResponse('Sync upload failed', error);
  }
}
