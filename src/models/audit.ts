import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuditLog extends Document {
  userId: mongoose.Types.ObjectId;
  action: string; // e.g. 'CREATE_TOOL', 'UPDATE_USER_ROLE', 'DELETE_REVIEW'
  entityId?: mongoose.Types.ObjectId;
  entityType?:
    | 'Tool'
    | 'Workflow'
    | 'Collection'
    | 'Blog'
    | 'User'
    | 'Review'
    | 'Category'
    | 'Settings';
  changes: {
    before?: Record<string, any>;
    after?: Record<string, any>;
  };
  ipAddress?: string;
  userAgent?: string;
  status: 'SUCCESS' | 'FAILED';
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true, index: true },
    entityId: { type: Schema.Types.ObjectId, index: true },
    entityType: {
      type: String,
      enum: ['Tool', 'Workflow', 'Collection', 'Blog', 'User', 'Review', 'Category', 'Settings'],
      index: true,
    },
    changes: {
      before: { type: Map, of: Schema.Types.Mixed },
      after: { type: Map, of: Schema.Types.Mixed },
    },
    ipAddress: { type: String },
    userAgent: { type: String },
    status: { type: String, enum: ['SUCCESS', 'FAILED'], default: 'SUCCESS', index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
