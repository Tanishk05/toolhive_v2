import mongoose, { Schema, Document, Model } from 'mongoose';

// --- Review Model ---
export interface IReview extends Document {
  userId: mongoose.Types.ObjectId;
  targetId: mongoose.Types.ObjectId;
  targetType: 'Tool' | 'Workflow';
  rating: number; // 1-5
  title?: string;
  content: string;
  likeCount: number;
  replies: {
    userId: mongoose.Types.ObjectId;
    content: string;
    createdAt: Date;
  }[];
  moderationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  isVerifiedPurchase: boolean; // Or verified user of the tool
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true, refPath: 'targetType' },
    targetType: { type: String, enum: ['Tool', 'Workflow'], required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String },
    content: { type: String, required: true },
    likeCount: { type: Number, default: 0 },
    replies: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    moderationStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'APPROVED',
      index: true,
    },
    isVerifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Prevent a user from reviewing the same target twice
ReviewSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true });

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);

// --- Bookmark Model ---
export interface IBookmark extends Document {
  userId: mongoose.Types.ObjectId;
  targetId: mongoose.Types.ObjectId;
  targetType: 'Tool' | 'Workflow' | 'Blog' | 'Collection';
  folderId?: mongoose.Types.ObjectId; // For custom bookmark folders later
  createdAt: Date;
}

const BookmarkSchema = new Schema<IBookmark>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true, refPath: 'targetType' },
    targetType: {
      type: String,
      enum: ['Tool', 'Workflow', 'Blog', 'Collection'],
      required: true,
      index: true,
    },
    folderId: { type: Schema.Types.ObjectId },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Prevent duplicate bookmarks
BookmarkSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true });

export const Bookmark: Model<IBookmark> =
  mongoose.models.Bookmark || mongoose.model<IBookmark>('Bookmark', BookmarkSchema);

// --- Notification Model ---
export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'SYSTEM' | 'REVIEW' | 'COLLECTION' | 'SOCIAL' | 'NEWSLETTER';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  scheduledFor?: Date;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['SYSTEM', 'REVIEW', 'COLLECTION', 'SOCIAL', 'NEWSLETTER'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    isRead: { type: Boolean, default: false, index: true },
    priority: { type: String, enum: ['LOW', 'NORMAL', 'HIGH'], default: 'NORMAL' },
    scheduledFor: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);

// --- Analytics Model ---
// Note: In a true massive-scale system, this would be in ClickHouse or TimescaleDB.
// For now, we store aggregated/rollup documents in MongoDB.
export interface IAnalytics extends Document {
  entityId: mongoose.Types.ObjectId;
  entityType: 'Tool' | 'Workflow' | 'Collection' | 'Blog';
  metric: 'VIEW' | 'CLICK' | 'SAVE' | 'SHARE';
  count: number;
  date: Date; // Granularity usually day or hour
}

const AnalyticsSchema = new Schema<IAnalytics>(
  {
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    entityType: {
      type: String,
      enum: ['Tool', 'Workflow', 'Collection', 'Blog'],
      required: true,
      index: true,
    },
    metric: { type: String, enum: ['VIEW', 'CLICK', 'SAVE', 'SHARE'], required: true, index: true },
    count: { type: Number, default: 0 },
    date: { type: Date, required: true, index: true },
  },
  { timestamps: false }
);

// Fast aggregations for date ranges
AnalyticsSchema.index({ entityId: 1, metric: 1, date: 1 }, { unique: true });

export const Analytics: Model<IAnalytics> =
  mongoose.models.Analytics || mongoose.model<IAnalytics>('Analytics', AnalyticsSchema);

// --- SearchHistory Model ---
export interface ISearchHistory extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId?: string; // For anonymous users
  query: string;
  filters: Record<string, any>;
  resultCount: number;
  createdAt: Date;
}

const SearchHistorySchema = new Schema<ISearchHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: String, index: true },
    query: { type: String, required: true, index: true },
    filters: { type: Map, of: Schema.Types.Mixed },
    resultCount: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const SearchHistory: Model<ISearchHistory> =
  mongoose.models.SearchHistory ||
  mongoose.model<ISearchHistory>('SearchHistory', SearchHistorySchema);

// --- UserActivity Model (for recently viewed, etc.) ---
export interface IUserActivity extends Document {
  userId: mongoose.Types.ObjectId;
  targetId: mongoose.Types.ObjectId;
  targetType: 'Tool' | 'Workflow' | 'Collection' | 'Blog';
  action: 'VIEW' | 'SEARCH' | 'COMPARE' | 'GENERATED_STACK';
  metadata?: Record<string, any>;
  createdAt: Date;
}

const UserActivitySchema = new Schema<IUserActivity>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetId: { type: Schema.Types.ObjectId, index: true, refPath: 'targetType' },
    targetType: { type: String, enum: ['Tool', 'Workflow', 'Collection', 'Blog'] },
    action: {
      type: String,
      enum: ['VIEW', 'SEARCH', 'COMPARE', 'GENERATED_STACK'],
      required: true,
    },
    metadata: { type: Map, of: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const UserActivity: Model<IUserActivity> =
  mongoose.models.UserActivity || mongoose.model<IUserActivity>('UserActivity', UserActivitySchema);
