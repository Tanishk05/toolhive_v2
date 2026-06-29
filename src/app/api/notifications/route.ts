import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Notification } from '@/models/Notification';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const dummyUserId = '507f1f77bcf86cd799439011'; // Mock Auth
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unread') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const query: any = { userId: dummyUserId };
    if (unreadOnly) {
      query.isRead = false;
    }

    const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(limit);

    return successResponse(notifications);
  } catch (error) {
    return errorResponse('Failed to fetch notifications', error);
  }
}

export async function PATCH(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const dummyUserId = '507f1f77bcf86cd799439011'; // Mock Auth

    if (!body.notificationIds || !Array.isArray(body.notificationIds)) {
      return errorResponse('Invalid payload', null, 400);
    }

    await Notification.updateMany(
      { _id: { $in: body.notificationIds }, userId: dummyUserId },
      { $set: { isRead: true, readAt: new Date() } }
    );

    return successResponse({ markedAsRead: body.notificationIds.length });
  } catch (error) {
    return errorResponse('Failed to update notifications', error);
  }
}
