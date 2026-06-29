import mongoose, { Schema, Document } from 'mongoose';

export type AgentStatus = 'DRAFT' | 'BETA' | 'PUBLISHED' | 'DEPRECATED';
export type AgentVisibility = 'PUBLIC' | 'PRIVATE' | 'UNLISTED';

export interface IAgent extends Document {
  slug: string;
  name: string;
  tagline: string;
  description: string;

  icon?: string;
  banner?: string;

  createdBy: mongoose.Types.ObjectId; // User or Org ID
  verified: boolean;

  categories: string[];
  tags: string[];
  capabilities: string[]; // e.g. "Research", "Code Generation"

  pricing: 'FREE' | 'PAID' | 'SUBSCRIPTION' | 'FREEMIUM';
  license: string;

  visibility: AgentVisibility;
  status: AgentStatus;

  // Reference to the active Immutable Blueprint Release
  activeReleaseId: mongoose.Types.ObjectId;
  latestRelease: string;

  // Flattened metadata for fast filtering and search (derived from blueprint usually)
  framework: string; // AutoGen, CrewAI, LangGraph, etc.
  supportedModels: string[]; // gpt-4, claude-3, etc.

  // Analytics
  downloads: number;
  activeUsers: number;
  rating: number;
  reviewCount: number;
  views: number;

  repository?: string;
  website?: string;
  demo?: string;

  createdAt: Date;
  updatedAt: Date;
}

// Removed BlueprintNodeSchema and BlueprintEdgeSchema (now in src/models/Blueprint.ts)

const AgentSchema = new Schema<IAgent>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },

    icon: String,
    banner: String,

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    verified: { type: Boolean, default: false },

    categories: [{ type: String, index: true }],
    tags: [{ type: String, index: true }],
    capabilities: [{ type: String, index: true }],

    pricing: { type: String, enum: ['FREE', 'PAID', 'SUBSCRIPTION', 'FREEMIUM'], default: 'FREE' },
    license: { type: String, default: 'MIT' },

    visibility: { type: String, enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'], default: 'PRIVATE' },
    status: { type: String, enum: ['DRAFT', 'BETA', 'PUBLISHED', 'DEPRECATED'], default: 'DRAFT' },

    // Reference to the active Immutable Blueprint Release
    activeReleaseId: { type: Schema.Types.ObjectId, ref: 'BlueprintRelease', required: true },
    latestRelease: { type: String, default: '1.0.0' },

    framework: { type: String, default: 'Custom' },
    supportedModels: [{ type: String }],

    downloads: { type: Number, default: 0 },
    activeUsers: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },

    repository: String,
    website: String,
    demo: String,
  },
  {
    timestamps: true,
  }
);

// Indexes for marketplace search
AgentSchema.index({ name: 'text', description: 'text', tagline: 'text' });
AgentSchema.index({ status: 1, visibility: 1 });

export const Agent = mongoose.models.Agent || mongoose.model<IAgent>('Agent', AgentSchema);
