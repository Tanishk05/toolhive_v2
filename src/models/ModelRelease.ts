import mongoose, { Schema, Document } from 'mongoose';

export interface IModelManifest {
  contextWindow?: number;
  maxOutputTokens?: number;
  tokenizer?: string;

  features: {
    streaming: boolean;
    functionCalling: boolean;
    structuredOutputs: boolean;
    jsonMode: boolean;
    visionSupport: boolean;
    audioSupport: boolean;
    videoSupport: boolean;
    fineTuning: boolean;
    batchApi: boolean;
  };

  pricing?: {
    inputTokensPerMillion?: number;
    outputTokensPerMillion?: number;
    cachedTokensPerMillion?: number;
    imageCostPer1k?: number;
    batchDiscountPercentage?: number;
  };

  supportedLanguages: string[];
  regions: string[];
}

export interface IModelRelease extends Document {
  workspaceId: mongoose.Types.ObjectId;
  version: string;
  checksum: string;

  manifest: IModelManifest;

  benchmarkScores: {
    metric: string; // e.g. 'MMLU', 'HumanEval', 'Latency'
    value: number;
    context?: string;
  }[];

  releaseNotes?: string;

  status: 'ALPHA' | 'BETA' | 'STABLE' | 'LTS' | 'DEPRECATED';
  isDeprecated: boolean;

  publishedBy: mongoose.Types.ObjectId;

  // Computed Scores
  documentationScore: number;
  compatibilityScore: number;
  overallScore: number;

  createdAt: Date;
}

const ModelManifestSchema = new Schema(
  {
    contextWindow: Number,
    maxOutputTokens: Number,
    tokenizer: String,

    features: {
      streaming: { type: Boolean, default: false },
      functionCalling: { type: Boolean, default: false },
      structuredOutputs: { type: Boolean, default: false },
      jsonMode: { type: Boolean, default: false },
      visionSupport: { type: Boolean, default: false },
      audioSupport: { type: Boolean, default: false },
      videoSupport: { type: Boolean, default: false },
      fineTuning: { type: Boolean, default: false },
      batchApi: { type: Boolean, default: false },
    },

    pricing: {
      inputTokensPerMillion: Number,
      outputTokensPerMillion: Number,
      cachedTokensPerMillion: Number,
      imageCostPer1k: Number,
      batchDiscountPercentage: Number,
    },

    supportedLanguages: [{ type: String }],
    regions: [{ type: String }],
  },
  { _id: false }
);

const ModelReleaseSchema = new Schema<IModelRelease>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'ModelWorkspace',
      required: true,
      index: true,
    },
    version: { type: String, required: true },
    checksum: { type: String, required: true, index: true },

    manifest: { type: ModelManifestSchema, required: true },

    benchmarkScores: [
      {
        metric: String,
        value: Number,
        context: String,
      },
    ],

    releaseNotes: String,

    status: {
      type: String,
      enum: ['ALPHA', 'BETA', 'STABLE', 'LTS', 'DEPRECATED'],
      default: 'STABLE',
    },
    isDeprecated: { type: Boolean, default: false },

    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    documentationScore: { type: Number, default: 0 },
    compatibilityScore: { type: Number, default: 0 },
    overallScore: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Immutable
  }
);

ModelReleaseSchema.pre('save', function (next: any) {
  if (!this.isNew && this.isModified()) {
    const modifiedPaths = this.modifiedPaths();
    if (modifiedPaths.length !== 1 || modifiedPaths[0] !== 'isDeprecated') {
      return next(new Error('ModelReleases are immutable. Only isDeprecated can be modified.'));
    }
  }
  next();
});

ModelReleaseSchema.index({ workspaceId: 1, version: 1 }, { unique: true });

export const ModelRelease =
  mongoose.models.ModelRelease || mongoose.model<IModelRelease>('ModelRelease', ModelReleaseSchema);
