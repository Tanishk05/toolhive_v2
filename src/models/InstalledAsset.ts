import mongoose, { Schema, Document } from 'mongoose';

export interface IInstalledAsset extends Document {
  userId: mongoose.Types.ObjectId;
  deviceId?: string; // Optional: If installed only on a specific device vs synced to all

  targetEntityId: mongoose.Types.ObjectId; // E.g. AgentWorkspace or MCPWorkspace ID
  targetReleaseId?: mongoose.Types.ObjectId; // The specific version installed

  targetType: 'AGENT' | 'MCP_SERVER' | 'PROMPT' | 'WORKFLOW' | 'MODEL' | 'TEMPLATE';

  installedVersion: string;
  status: 'ACTIVE' | 'OUTDATED' | 'UNINSTALLED' | 'ERROR';

  // Desktop OS specific metadata
  localPath?: string;
  executionRequirements?: any; // Placeholder for Phase 13.8.1 Universal Runtime Manager

  installedAt: Date;
  updatedAt: Date;
}

const InstalledAssetSchema = new Schema<IInstalledAsset>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    deviceId: { type: String }, // Links to DeviceSession.deviceId

    targetEntityId: { type: Schema.Types.ObjectId, required: true, index: true },
    targetReleaseId: { type: Schema.Types.ObjectId },

    targetType: {
      type: String,
      enum: ['AGENT', 'MCP_SERVER', 'PROMPT', 'WORKFLOW', 'MODEL', 'TEMPLATE'],
      required: true,
    },

    installedVersion: { type: String, required: true },
    status: {
      type: String,
      enum: ['ACTIVE', 'OUTDATED', 'UNINSTALLED', 'ERROR'],
      default: 'ACTIVE',
    },

    localPath: String,
    executionRequirements: Schema.Types.Mixed,

    installedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

InstalledAssetSchema.index({ userId: 1, targetEntityId: 1 }, { unique: true });

export const InstalledAsset =
  mongoose.models.InstalledAsset ||
  mongoose.model<IInstalledAsset>('InstalledAsset', InstalledAssetSchema);
