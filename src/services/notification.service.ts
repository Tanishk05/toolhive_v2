import { Notification } from '@/models';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Types } from 'mongoose';

export class NotificationService {
  async getUserNotifications(userId: string, limit: number = 20) {
    await connectToDatabase();
    return Notification.find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async getUnreadCount(userId: string) {
    await connectToDatabase();
    return Notification.countDocuments({ userId: new Types.ObjectId(userId), isRead: false });
  }

  async markAsRead(notificationId: string, userId: string) {
    await connectToDatabase();
    return Notification.findOneAndUpdate(
      { _id: new Types.ObjectId(notificationId), userId: new Types.ObjectId(userId) },
      { $set: { isRead: true } },
      { new: true }
    );
  }

  async markAllAsRead(userId: string) {
    await connectToDatabase();
    return Notification.updateMany(
      { userId: new Types.ObjectId(userId), isRead: false },
      { $set: { isRead: true } }
    );
  }

  async createNotification(data: {
    userId: string;
    type: 'SYSTEM' | 'REVIEW' | 'COLLECTION' | 'SOCIAL' | 'NEWSLETTER';
    title: string;
    message: string;
    link?: string;
    priority?: 'LOW' | 'NORMAL' | 'HIGH';
  }) {
    await connectToDatabase();
    return Notification.create({
      ...data,
      userId: new Types.ObjectId(data.userId),
    });
  }
}
