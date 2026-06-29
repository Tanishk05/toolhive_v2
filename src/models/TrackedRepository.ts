import mongoose, { Schema, Document } from 'mongoose';

export interface ITrackedRepository extends Document {
  owner: string;
  name: string;
  fullName: string; // owner/name
  url: string;

  description?: string;

  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;

  license?: string;
  languages: string[];
  topics: string[];

  // AI-detected classification
  detectedType:
    | 'MCP_SERVER'
    | 'AGENT'
    | 'SDK'
    | 'FRAMEWORK'
    | 'TEMPLATE'
    | 'MODEL'
    | 'DATASET'
    | 'OTHER';

  contributors: number;
  lastCommitAt?: Date;

  // Trend tracking
  starsHistory: {
    date: Date;
    count: number;
  }[];

  isArchived: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const TrackedRepositorySchema = new Schema<ITrackedRepository>(
  {
    owner: { type: String, required: true },
    name: { type: String, required: true },
    fullName: { type: String, required: true, unique: true, index: true },
    url: { type: String, required: true },

    description: String,

    stars: { type: Number, default: 0 },
    forks: { type: Number, default: 0 },
    openIssues: { type: Number, default: 0 },
    watchers: { type: Number, default: 0 },

    license: String,
    languages: [{ type: String }],
    topics: [{ type: String, index: true }],

    detectedType: {
      type: String,
      enum: ['MCP_SERVER', 'AGENT', 'SDK', 'FRAMEWORK', 'TEMPLATE', 'MODEL', 'DATASET', 'OTHER'],
      default: 'OTHER',
    },

    contributors: { type: Number, default: 0 },
    lastCommitAt: Date,

    starsHistory: [
      {
        date: { type: Date },
        count: { type: Number },
      },
    ],

    isArchived: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

TrackedRepositorySchema.index({ description: 'text', topics: 'text' });

export const TrackedRepository =
  mongoose.models.TrackedRepository ||
  mongoose.model<ITrackedRepository>('TrackedRepository', TrackedRepositorySchema);
