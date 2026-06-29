import mongoose, { Schema, Document } from 'mongoose';

export interface IAPIManifest {
  endpoints: {
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';
    description?: string;
  }[];

  authentication: ('OAuth' | 'JWT' | 'API Key' | 'None' | 'Basic')[];

  rateLimits?: {
    requestsPerMinute?: number;
    tokensPerMinute?: number;
    burstLimit?: number;
  };

  supportedModels: mongoose.Types.ObjectId[]; // The models this API exposes

  dependencies: string[]; // E.g., 'express', 'node' if it's an SDK
}

export interface IAPIRelease extends Document {
  workspaceId: mongoose.Types.ObjectId;
  version: string;
  checksum: string;

  manifest: IAPIManifest;

  releaseNotes?: string;

  status: 'ALPHA' | 'BETA' | 'STABLE' | 'LTS' | 'DEPRECATED';
  isDeprecated: boolean;

  publishedBy: mongoose.Types.ObjectId;

  documentationScore: number;
  overallScore: number;

  createdAt: Date;
}

const APIManifestSchema = new Schema(
  {
    endpoints: [
      {
        path: String,
        method: {
          type: String,
          enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
        },
        description: String,
      },
    ],
    authentication: [{ type: String }],
    rateLimits: {
      requestsPerMinute: Number,
      tokensPerMinute: Number,
      burstLimit: Number,
    },
    supportedModels: [{ type: Schema.Types.ObjectId, ref: 'ModelRelease' }],
    dependencies: [{ type: String }],
  },
  { _id: false }
);

const APIReleaseSchema = new Schema<IAPIRelease>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'APIWorkspace', required: true, index: true },
    version: { type: String, required: true },
    checksum: { type: String, required: true, index: true },

    manifest: { type: APIManifestSchema, required: true },

    releaseNotes: String,

    status: {
      type: String,
      enum: ['ALPHA', 'BETA', 'STABLE', 'LTS', 'DEPRECATED'],
      default: 'STABLE',
    },
    isDeprecated: { type: Boolean, default: false },

    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    documentationScore: { type: Number, default: 0 },
    overallScore: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Immutable
  }
);

APIReleaseSchema.pre('save', function (next: any) {
  if (!this.isNew && this.isModified()) {
    const modifiedPaths = this.modifiedPaths();
    if (modifiedPaths.length !== 1 || modifiedPaths[0] !== 'isDeprecated') {
      return next(new Error('APIReleases are immutable. Only isDeprecated can be modified.'));
    }
  }
  next();
});

APIReleaseSchema.index({ workspaceId: 1, version: 1 }, { unique: true });

export const APIRelease =
  mongoose.models.APIRelease || mongoose.model<IAPIRelease>('APIRelease', APIReleaseSchema);
