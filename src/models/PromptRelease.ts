import mongoose, { Schema, Document } from 'mongoose';

export interface IPromptManifest {
  type: 'PROMPT' | 'WORKFLOW' | 'TEMPLATE' | 'PACK';
  language: string;

  // For basic prompts
  system?: string;
  user?: string;

  // For Workflows / Packs
  nodes?: { id: string; type: string; data: any }[];
  edges?: { source: string; target: string }[];

  variables: { name: string; type: string; required: boolean; default?: any }[];

  outputFormat: 'Text' | 'JSON Schema' | 'Markdown' | 'XML';
  jsonSchema?: Record<string, any>;

  modelCompatibility: string[]; // E.g. ['gpt-4o', 'claude-3.5-sonnet']
  mcpDependencies: string[]; // Slug IDs of MCP servers
  apiDependencies: string[]; // Slug IDs of API entities

  hyperparameters?: {
    temperature?: number;
    topP?: number;
    maxTokens?: number;
    stopSequences?: string[];
  };

  estimatedCostPerRun?: number;
}

export interface IPromptRelease extends Document {
  workspaceId: mongoose.Types.ObjectId;
  version: string;
  checksum: string;

  manifest: IPromptManifest;
  executionManifest?: Record<string, any>; // The compiled graph ready for a future Python/TS runner

  releaseNotes?: string;
  migrationGuide?: string;
  breakingChanges?: boolean;

  status: 'DRAFT' | 'ALPHA' | 'BETA' | 'STABLE' | 'LTS' | 'DEPRECATED';
  isDeprecated: boolean;

  publishedBy: mongoose.Types.ObjectId;

  // Computed Scores
  qualityScore: number;
  optimizationScore: number;

  createdAt: Date;
}

const PromptManifestSchema = new Schema(
  {
    type: { type: String, required: true },
    language: { type: String, default: 'English' },

    system: String,
    user: String,

    nodes: [{ type: Schema.Types.Mixed }],
    edges: [{ type: Schema.Types.Mixed }],

    variables: [{ type: Schema.Types.Mixed }],

    outputFormat: { type: String, default: 'Text' },
    jsonSchema: { type: Schema.Types.Mixed },

    modelCompatibility: [{ type: String }],
    mcpDependencies: [{ type: String }],
    apiDependencies: [{ type: String }],

    hyperparameters: { type: Schema.Types.Mixed },
    estimatedCostPerRun: Number,
  },
  { _id: false }
);

const PromptReleaseSchema = new Schema<IPromptRelease>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'PromptWorkspace',
      required: true,
      index: true,
    },
    version: { type: String, required: true },
    checksum: { type: String, required: true, index: true },

    manifest: { type: PromptManifestSchema, required: true },
    executionManifest: { type: Schema.Types.Mixed },

    releaseNotes: String,
    migrationGuide: String,
    breakingChanges: { type: Boolean, default: false },

    status: {
      type: String,
      enum: ['DRAFT', 'ALPHA', 'BETA', 'STABLE', 'LTS', 'DEPRECATED'],
      default: 'STABLE',
    },
    isDeprecated: { type: Boolean, default: false },

    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    qualityScore: { type: Number, default: 0 },
    optimizationScore: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Immutable
  }
);

// Prevent modifications after initial save
PromptReleaseSchema.pre('save', function (next: any) {
  if (!this.isNew && this.isModified()) {
    const modifiedPaths = this.modifiedPaths();
    if (modifiedPaths.length !== 1 || modifiedPaths[0] !== 'isDeprecated') {
      return next(new Error('PromptReleases are immutable. Only isDeprecated can be modified.'));
    }
  }
  next();
});

PromptReleaseSchema.index({ workspaceId: 1, version: 1 }, { unique: true });

export const PromptRelease =
  mongoose.models.PromptRelease ||
  mongoose.model<IPromptRelease>('PromptRelease', PromptReleaseSchema);
