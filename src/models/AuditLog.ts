import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLog extends Document {
  organizationId: mongoose.Types.ObjectId;
  teamId?: mongoose.Types.ObjectId;
  projectId?: mongoose.Types.ObjectId;

  actorId: mongoose.Types.ObjectId; // User who performed the action

  action:
    | 'CREATED'
    | 'UPDATED'
    | 'DELETED'
    | 'PUBLISHED'
    | 'APPROVED'
    | 'REJECTED'
    | 'INVITED'
    | 'PERMISSION_CHANGED'
    | 'SECRET_ACCESSED'
    | 'SECRET_ROTATED'
    | 'LOGIN'
    | 'EXPORT'
    | 'IMPORT';

  targetEntityId?: mongoose.Types.ObjectId;
  targetEntityType?: 'USER' | 'TEAM' | 'PROJECT' | 'AGENT' | 'MCP_SERVER' | 'SECRET' | 'APPROVAL';

  metadata?: any; // e.g., Before/After state, or reason for rejection
  ipAddress?: string;
  userAgent?: string;

  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },

    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    action: { type: String, required: true, index: true },

    targetEntityId: { type: Schema.Types.ObjectId },
    targetEntityType: { type: String },

    metadata: Schema.Types.Mixed,

    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Audit logs are immutable
  }
);

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
