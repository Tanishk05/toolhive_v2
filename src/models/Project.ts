import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  organizationId: mongoose.Types.ObjectId;
  teamId?: mongoose.Types.ObjectId;

  name: string;
  slug: string;
  description: string;

  visibility: 'PRIVATE' | 'TEAM' | 'ORG' | 'PUBLIC';

  members: {
    user: mongoose.Types.ObjectId;
    role: 'ADMIN' | 'DEVELOPER' | 'REVIEWER' | 'VIEWER';
  }[];

  // Asset Registry
  agents: mongoose.Types.ObjectId[];
  blueprints: mongoose.Types.ObjectId[];
  mcpServers: mongoose.Types.ObjectId[];
  prompts: mongoose.Types.ObjectId[];
  models: mongoose.Types.ObjectId[];
  apis: mongoose.Types.ObjectId[];
  collections: mongoose.Types.ObjectId[];

  // Intelligence Layer (Phase 13.7.1 prep)
  dependencyGraph?: any; // Represents the impact of assets on each other
  securityScore?: number;

  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    teamId: { type: Schema.Types.ObjectId, ref: 'Team' },

    name: { type: String, required: true },
    slug: { type: String, required: true, index: true },
    description: { type: String, required: true },

    visibility: { type: String, enum: ['PRIVATE', 'TEAM', 'ORG', 'PUBLIC'], default: 'PRIVATE' },

    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        role: {
          type: String,
          enum: ['ADMIN', 'DEVELOPER', 'REVIEWER', 'VIEWER'],
          default: 'VIEWER',
        },
      },
    ],

    agents: [{ type: Schema.Types.ObjectId, ref: 'AgentWorkspace' }],
    blueprints: [{ type: Schema.Types.ObjectId, ref: 'BlueprintWorkspace' }],
    mcpServers: [{ type: Schema.Types.ObjectId, ref: 'MCPWorkspace' }],
    prompts: [{ type: Schema.Types.ObjectId, ref: 'PromptWorkspace' }],
    models: [{ type: Schema.Types.ObjectId, ref: 'ModelWorkspace' }],
    apis: [{ type: Schema.Types.ObjectId, ref: 'APIWorkspace' }],
    collections: [{ type: Schema.Types.ObjectId, ref: 'CommunityPost' }], // Will ref Collection in future

    dependencyGraph: Schema.Types.Mixed,
    securityScore: Number,
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ name: 'text', description: 'text' });
ProjectSchema.index({ organizationId: 1, slug: 1 }, { unique: true });

export const Project =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
