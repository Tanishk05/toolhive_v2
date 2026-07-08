import { connectToDatabase } from '@/lib/db/mongoose';
import { AuditLog } from '@/models/AuditLog';
import mongoose from 'mongoose';

interface LogActionParams {
  organizationId?: string; // Optional for user-centric actions
  actorId: string;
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
    | 'IMPORT'
    | 'REGISTER';
  targetEntityId?: string;
  targetEntityType?: 'USER' | 'TEAM' | 'PROJECT' | 'AGENT' | 'MCP_SERVER' | 'SECRET' | 'APPROVAL';
  metadata?: any;
  ipAddress?: string;
  userAgent?: string;
}

export const auditLogger = {
  log: async (params: LogActionParams) => {
    try {
      await connectToDatabase();
      const logEntry = new AuditLog({
        // Default to the actor's ID as org if none is provided for personal actions
        organizationId: params.organizationId
          ? new mongoose.Types.ObjectId(params.organizationId)
          : new mongoose.Types.ObjectId(params.actorId),
        actorId: new mongoose.Types.ObjectId(params.actorId),
        action: params.action,
        targetEntityId: params.targetEntityId
          ? new mongoose.Types.ObjectId(params.targetEntityId)
          : undefined,
        targetEntityType: params.targetEntityType,
        metadata: params.metadata,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      });
      await logEntry.save();
    } catch (error) {
      console.error('AuditLog failed:', error);
      // In enterprise systems, failing to audit should ideally block the action,
      // but we will swallow it here to prevent system downtime.
    }
  },
};
