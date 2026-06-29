import mongoose, { Schema, Document } from 'mongoose';

export type PromptType = 'PROMPT' | 'WORKFLOW' | 'TEMPLATE' | 'PACK';

export interface IPromptWorkspace extends Document {
  type: PromptType;

  title: string;
  slug: string;
  description: string;

  category: string;
  industry?: string;

  createdBy: mongoose.Types.ObjectId;
  visibility: 'PUBLIC' | 'PRIVATE' | 'UNLISTED';
  pricing: 'FREE' | 'PAID' | 'SUBSCRIPTION';

  license: string;
  repository?: string;
  documentation?: string;

  forkedFrom?: mongoose.Types.ObjectId; // Original PromptWorkspace ID

  // Reference to the active Immutable Release
  activeReleaseId?: mongoose.Types.ObjectId;
  latestReleaseVersion?: string;

  // Temporary mutable state before publish
  latestDraft: Record<string, any>; // The visual node graph or raw prompt string

  createdAt: Date;
  updatedAt: Date;
}

const PromptWorkspaceSchema = new Schema<IPromptWorkspace>(
  {
    type: { type: String, required: true, enum: ['PROMPT', 'WORKFLOW', 'TEMPLATE', 'PACK'] },

    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },

    category: { type: String, required: true },
    industry: { type: String },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    visibility: { type: String, enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'], default: 'PRIVATE' },
    pricing: { type: String, enum: ['FREE', 'PAID', 'SUBSCRIPTION'], default: 'FREE' },

    license: { type: String, default: 'MIT' },
    repository: String,
    documentation: String,

    forkedFrom: { type: Schema.Types.ObjectId, ref: 'PromptWorkspace' },

    activeReleaseId: { type: Schema.Types.ObjectId, ref: 'PromptRelease' },
    latestReleaseVersion: { type: String },

    latestDraft: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
  }
);

PromptWorkspaceSchema.index({ title: 'text', description: 'text', category: 'text' });

export const PromptWorkspace =
  mongoose.models.PromptWorkspace ||
  mongoose.model<IPromptWorkspace>('PromptWorkspace', PromptWorkspaceSchema);
