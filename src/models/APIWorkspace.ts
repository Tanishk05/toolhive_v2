import mongoose, { Schema, Document } from 'mongoose';

export type APIProtocol = 'REST' | 'GraphQL' | 'gRPC' | 'WebSocket' | 'SSE' | 'SDK' | 'Webhook';

export interface IAPIWorkspace extends Document {
  name: string;
  slug: string;
  description: string;

  provider: string; // Links to Provider entity in reality

  protocol: APIProtocol;

  createdBy: mongoose.Types.ObjectId;
  visibility: 'PUBLIC' | 'PRIVATE' | 'UNLISTED';

  documentation?: string;
  baseUri?: string;

  activeReleaseId?: mongoose.Types.ObjectId;
  latestReleaseVersion?: string;

  latestDraft: Record<string, any>;

  createdAt: Date;
  updatedAt: Date;
}

const APIWorkspaceSchema = new Schema<IAPIWorkspace>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },

    provider: { type: String, required: true, index: true },

    protocol: { type: String, required: true },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    visibility: { type: String, enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'], default: 'PUBLIC' },

    documentation: String,
    baseUri: String,

    activeReleaseId: { type: Schema.Types.ObjectId, ref: 'APIRelease' },
    latestReleaseVersion: String,

    latestDraft: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
  }
);

APIWorkspaceSchema.index({ name: 'text', description: 'text' });

export const APIWorkspace =
  mongoose.models.APIWorkspace || mongoose.model<IAPIWorkspace>('APIWorkspace', APIWorkspaceSchema);
