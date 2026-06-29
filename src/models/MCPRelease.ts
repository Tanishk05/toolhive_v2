import mongoose, { Schema, Document } from 'mongoose';

export interface IMCPManifest {
  protocolVersion: string;
  transports: ('stdio' | 'http' | 'sse' | 'websocket')[];
  authentication: 'OAuth' | 'JWT' | 'API Key' | 'None';
  language: string; // e.g., Python, TypeScript, Go
  runtimeRequirements: {
    node?: string;
    python?: string;
    docker?: boolean;
    os?: string[];
  };
  dependencies: string[]; // E.g. 'postgres', 'aws-sdk'
  capabilities: string[]; // E.g. 'Filesystem', 'Web Search'
  permissions: string[]; // E.g. 'read:file', 'write:file'
  tools: { name: string; description: string }[];
  resources: { name: string; type: string }[];
  prompts: { name: string; description: string }[];
}

export interface IMCPRelease extends Document {
  workspaceId: mongoose.Types.ObjectId;
  version: string;
  checksum: string;

  manifest: IMCPManifest;
  executionManifest?: Record<string, any>; // Stripped down for future runtime

  releaseNotes?: string;
  migrationGuide?: string;
  breakingChanges?: boolean;

  status: 'ALPHA' | 'BETA' | 'STABLE' | 'LTS' | 'DEPRECATED';
  isDeprecated: boolean;

  publishedBy: mongoose.Types.ObjectId;

  // Computed Scores via Validators
  compatibilityScore: number;
  securityScore: number;
  documentationScore: number;
  executionScore: number;

  provenance:
    | 'Official Registry'
    | 'GitHub Import'
    | 'Community Submission'
    | 'Organization'
    | 'AI Generated'
    | 'Fork';
  hostingMetadata?: {
    type: 'Self Hosted' | 'Managed' | 'Cloud' | 'Hybrid';
    runtime: 'Docker' | 'Kubernetes' | 'Serverless' | 'Edge';
    cpuEstimate?: number; // e.g. vCPUs
    ramEstimate?: number; // in MB
    diskEstimate?: number; // in MB
  };

  createdAt: Date;
}

const MCPManifestSchema = new Schema(
  {
    protocolVersion: { type: String, required: true },
    transports: [{ type: String, enum: ['stdio', 'http', 'sse', 'websocket'] }],
    authentication: { type: String, enum: ['OAuth', 'JWT', 'API Key', 'None'] },
    language: { type: String, required: true },
    runtimeRequirements: { type: Schema.Types.Mixed, default: {} },
    dependencies: [{ type: String }],
    capabilities: [{ type: String }],
    permissions: [{ type: String }],
    tools: [{ type: Schema.Types.Mixed }],
    resources: [{ type: Schema.Types.Mixed }],
    prompts: [{ type: Schema.Types.Mixed }],
  },
  { _id: false }
);

const MCPReleaseSchema = new Schema<IMCPRelease>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'MCPWorkspace', required: true, index: true },
    version: { type: String, required: true },
    checksum: { type: String, required: true, index: true },

    manifest: { type: MCPManifestSchema, required: true },
    executionManifest: { type: Schema.Types.Mixed },

    releaseNotes: String,
    migrationGuide: String,
    breakingChanges: { type: Boolean, default: false },

    status: {
      type: String,
      enum: ['ALPHA', 'BETA', 'STABLE', 'LTS', 'DEPRECATED'],
      default: 'STABLE',
    },
    isDeprecated: { type: Boolean, default: false },

    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    compatibilityScore: { type: Number, default: 0 },
    securityScore: { type: Number, default: 0 },
    documentationScore: { type: Number, default: 0 },
    executionScore: { type: Number, default: 0 },

    provenance: {
      type: String,
      enum: [
        'Official Registry',
        'GitHub Import',
        'Community Submission',
        'Organization',
        'AI Generated',
        'Fork',
      ],
      default: 'Community Submission',
    },
    hostingMetadata: {
      type: {
        type: String,
        enum: ['Self Hosted', 'Managed', 'Cloud', 'Hybrid'],
      },
      runtime: { type: String, enum: ['Docker', 'Kubernetes', 'Serverless', 'Edge'] },
      cpuEstimate: Number,
      ramEstimate: Number,
      diskEstimate: Number,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Immutable
  }
);

// Prevent modifications after initial save
MCPReleaseSchema.pre('save', function (next: any) {
  if (!this.isNew && this.isModified()) {
    const modifiedPaths = this.modifiedPaths();
    if (modifiedPaths.length !== 1 || modifiedPaths[0] !== 'isDeprecated') {
      return next(new Error('MCPReleases are immutable. Only isDeprecated can be modified.'));
    }
  }
  next();
});

MCPReleaseSchema.index({ workspaceId: 1, version: 1 }, { unique: true });

export const MCPRelease =
  mongoose.models.MCPRelease || mongoose.model<IMCPRelease>('MCPRelease', MCPReleaseSchema);
