import mongoose, { Schema, Document } from 'mongoose';
import { IBlueprintNode, IBlueprintEdge } from './Blueprint';

export interface IBlueprintRelease extends Document {
  blueprintId: mongoose.Types.ObjectId;
  version: string; // e.g. '1.0.0', '1.1.0'
  releaseNotes?: string;

  nodes: IBlueprintNode[];
  edges: IBlueprintEdge[];
  variables: Record<string, any>;

  checksum: string; // SHA-256 of nodes+edges for immutable verification
  isDeprecated: boolean;

  publishedBy: mongoose.Types.ObjectId; // User who published this release

  // Computed Metadata at release time
  executionScore: number;
  dependencies: string[]; // List of models, MCPs required

  createdAt: Date;
}

const BlueprintReleaseSchema = new Schema<IBlueprintRelease>(
  {
    blueprintId: { type: Schema.Types.ObjectId, ref: 'Blueprint', required: true, index: true },
    version: { type: String, required: true },
    releaseNotes: { type: String },

    // Exact snapshot from Blueprint at publish time
    nodes: { type: Schema.Types.Mixed, default: [] },
    edges: { type: Schema.Types.Mixed, default: [] },
    variables: { type: Schema.Types.Mixed, default: {} },

    checksum: { type: String, required: true, index: true },
    isDeprecated: { type: Boolean, default: false },

    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    executionScore: { type: Number, default: 0 },
    dependencies: [{ type: String }],
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Immutable, so no updatedAt
  }
);

// Prevent modifications after initial save
BlueprintReleaseSchema.pre('save', function (next: any) {
  if (!this.isNew && this.isModified()) {
    // We only allow modifying isDeprecated
    const modifiedPaths = this.modifiedPaths();
    if (modifiedPaths.length !== 1 || modifiedPaths[0] !== 'isDeprecated') {
      return next(new Error('BlueprintReleases are immutable. Only isDeprecated can be modified.'));
    }
  }
  next();
});

// Enforce unique versions per blueprint
BlueprintReleaseSchema.index({ blueprintId: 1, version: 1 }, { unique: true });

export const BlueprintRelease =
  mongoose.models.BlueprintRelease ||
  mongoose.model<IBlueprintRelease>('BlueprintRelease', BlueprintReleaseSchema);
