import mongoose, { Schema, Document } from 'mongoose';

export type MCPVisibility = 'PUBLIC' | 'PRIVATE' | 'UNLISTED';

export interface IMCPWorkspace extends Document {
  name: string;
  slug: string;
  description: string;

  repository?: string;
  documentation?: string;
  license: string;

  createdBy: mongoose.Types.ObjectId; // User or Org ID
  visibility: MCPVisibility;
  isTemplate: boolean;

  // Reference to the active Immutable MCP Release
  activeReleaseId?: mongoose.Types.ObjectId;
  latestReleaseVersion?: string;

  // Temporary mutable state before publish
  latestDraft: Record<string, any>;

  createdAt: Date;
  updatedAt: Date;
}

const MCPWorkspaceSchema = new Schema<IMCPWorkspace>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },

    repository: String,
    documentation: String,
    license: { type: String, default: 'MIT' },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    visibility: { type: String, enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'], default: 'PRIVATE' },
    isTemplate: { type: Boolean, default: false },

    activeReleaseId: { type: Schema.Types.ObjectId, ref: 'MCPRelease' },
    latestReleaseVersion: { type: String },

    latestDraft: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
  }
);

MCPWorkspaceSchema.index({ name: 'text', description: 'text' });

export const MCPWorkspace =
  mongoose.models.MCPWorkspace || mongoose.model<IMCPWorkspace>('MCPWorkspace', MCPWorkspaceSchema);
