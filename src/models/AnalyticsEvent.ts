import mongoose, { Schema, Document, Model } from 'mongoose';

export type AnalyticsEventType =
  | 'VIEW'
  | 'SEARCH'
  | 'CLICK_OUT'
  | 'RECOMMENDATION_CLICK'
  | 'COMPARISON'
  | 'FAVORITE'
  | 'SHARE';

export interface IAnalyticsEvent extends Document {
  eventType: AnalyticsEventType;
  userId?: string; // Optional: Anonymous users allowed
  entityId?: mongoose.Types.ObjectId; // E.g., Tool ID, Collection ID
  entityType?: string; // e.g., 'TOOL', 'CATEGORY'
  metadata: Record<string, any>; // Flexible payload (e.g., search query, filter used, recommendation reason)
  sessionId: string;
  createdAt: Date;
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>(
  {
    eventType: { type: String, required: true, index: true },
    userId: { type: String, index: true },
    entityId: { type: Schema.Types.ObjectId, index: true },
    entityType: { type: String, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    sessionId: { type: String, required: true, index: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Time-series style, immutable
    timeseries: {
      timeField: 'createdAt',
      metaField: 'metadata',
      granularity: 'hours', // Optimized for aggregation by MongoDB
    },
  }
);

// Compound index for fast aggregation (e.g. "How many VIEWS did Tool A get this week?")
AnalyticsEventSchema.index({ entityId: 1, eventType: 1, createdAt: -1 });

export const AnalyticsEvent: Model<IAnalyticsEvent> =
  mongoose.models.AnalyticsEvent ||
  mongoose.model<IAnalyticsEvent>('AnalyticsEvent', AnalyticsEventSchema);
