import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  organizationId?: mongoose.Types.ObjectId;

  type:
    | 'SYSTEM_ALERT'
    | 'SECURITY_ALERT'
    | 'NEW_RELEASE'
    | 'APPROVAL_REQUEST'
    | 'MENTION'
    | 'COMMUNITY_REPLY';

  title: string;
  message: string;

  // Universal deep link (e.g. toolhive://mcp/github or /models/gpt-4o)
  actionLink?: string;

  isRead: boolean;
  readAt?: Date;

  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization' },

    type: {
      type: String,
      enum: [
        'SYSTEM_ALERT',
        'SECURITY_ALERT',
        'NEW_RELEASE',
        'APPROVAL_REQUEST',
        'MENTION',
        'COMMUNITY_REPLY',
      ],
      required: true,
    },

    title: { type: String, required: true },
    message: { type: String, required: true },
    actionLink: String,

    isRead: { type: Boolean, default: false },
    readAt: Date,
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const Notification =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
