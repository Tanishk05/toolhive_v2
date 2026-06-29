import mongoose, { Schema, Document } from 'mongoose';

export interface ISyncQueue extends Document {
  userId: mongoose.Types.ObjectId;
  deviceId: string;

  // The type of mutation that occurred offline
  action: 'CREATE' | 'UPDATE' | 'DELETE';

  // What collection is being mutated
  targetType: 'PROMPT' | 'WORKFLOW' | 'COLLECTION' | 'WORKSPACE_DRAFT';
  targetId?: mongoose.Types.ObjectId;

  // The actual JSON delta/payload
  payload: any;

  status: 'PENDING' | 'PROCESSED' | 'FAILED' | 'CONFLICT';
  errorMessage?: string;

  timestamp: Date; // When the offline action occurred
}

const SyncQueueSchema = new Schema<ISyncQueue>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    deviceId: { type: String, required: true },

    action: { type: String, enum: ['CREATE', 'UPDATE', 'DELETE'], required: true },
    targetType: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId },

    payload: { type: Schema.Types.Mixed, required: true },

    status: {
      type: String,
      enum: ['PENDING', 'PROCESSED', 'FAILED', 'CONFLICT'],
      default: 'PENDING',
      index: true,
    },
    errorMessage: String,

    timestamp: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export const SyncQueue =
  mongoose.models.SyncQueue || mongoose.model<ISyncQueue>('SyncQueue', SyncQueueSchema);
