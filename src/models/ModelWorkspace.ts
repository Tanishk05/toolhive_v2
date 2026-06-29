import mongoose, { Schema, Document } from 'mongoose';

export type ModelType =
  | 'LLM'
  | 'EMBEDDING'
  | 'VISION'
  | 'IMAGE_GEN'
  | 'AUDIO_GEN'
  | 'REASONING'
  | 'OCR'
  | 'TRANSLATION';

export interface IModelWorkspace extends Document {
  type: ModelType;

  name: string;
  slug: string;
  description: string;

  provider: string; // E.g. 'OpenAI', 'Anthropic'. In reality, this could link to a Provider entity.
  organization?: string;

  createdBy: mongoose.Types.ObjectId;
  visibility: 'PUBLIC' | 'PRIVATE' | 'UNLISTED';

  isOpenSource: boolean;
  license: string;
  pricingModel: 'FREE' | 'FREEMIUM' | 'PAY_AS_YOU_GO' | 'ENTERPRISE';

  repository?: string;
  documentation?: string;
  website?: string;

  // Reference to the active Immutable Release
  activeReleaseId?: mongoose.Types.ObjectId;
  latestReleaseVersion?: string;

  // Temporary mutable state before publish
  latestDraft: Record<string, any>; // Used to construct the manifest before publishing

  createdAt: Date;
  updatedAt: Date;
}

const ModelWorkspaceSchema = new Schema<IModelWorkspace>(
  {
    type: { type: String, required: true },

    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },

    provider: { type: String, required: true, index: true },
    organization: { type: String },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    visibility: { type: String, enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'], default: 'PUBLIC' },

    isOpenSource: { type: Boolean, default: false },
    license: { type: String, default: 'Proprietary' },
    pricingModel: {
      type: String,
      enum: ['FREE', 'FREEMIUM', 'PAY_AS_YOU_GO', 'ENTERPRISE'],
      default: 'PAY_AS_YOU_GO',
    },

    repository: String,
    documentation: String,
    website: String,

    activeReleaseId: { type: Schema.Types.ObjectId, ref: 'ModelRelease' },
    latestReleaseVersion: { type: String },

    latestDraft: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
  }
);

ModelWorkspaceSchema.index({ name: 'text', description: 'text', provider: 'text' });

export const ModelWorkspace =
  mongoose.models.ModelWorkspace ||
  mongoose.model<IModelWorkspace>('ModelWorkspace', ModelWorkspaceSchema);
