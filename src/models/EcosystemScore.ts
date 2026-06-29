import mongoose, { Schema, Document } from 'mongoose';

export interface IEcosystemScore extends Document {
  entityId: mongoose.Types.ObjectId;
  entityType: string; // 'MODEL', 'AGENT', 'MCP_SERVER', etc.
  entitySlug: string;

  scores: {
    popularity: number; // Stars, installs, views
    quality: number; // Validation score, benchmark results
    security: number; // CVE exposure, dependency health
    community: number; // Discussions, replies, tutorials
    maintenance: number; // Commit recency, release cadence
    documentation: number; // Readme length, examples, guides
    trust: number; // Publisher verification, review sentiment
  };

  overallScore: number; // 0-100 weighted aggregate

  trendDirection: 'RISING' | 'STABLE' | 'DECLINING';
  trendDelta: number; // Change since last computation

  computedAt: Date;
}

const EcosystemScoreSchema = new Schema<IEcosystemScore>(
  {
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entitySlug: { type: String, required: true },

    scores: {
      popularity: { type: Number, default: 0 },
      quality: { type: Number, default: 0 },
      security: { type: Number, default: 0 },
      community: { type: Number, default: 0 },
      maintenance: { type: Number, default: 0 },
      documentation: { type: Number, default: 0 },
      trust: { type: Number, default: 0 },
    },

    overallScore: { type: Number, default: 0, index: true },

    trendDirection: { type: String, enum: ['RISING', 'STABLE', 'DECLINING'], default: 'STABLE' },
    trendDelta: { type: Number, default: 0 },

    computedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

EcosystemScoreSchema.index({ entityId: 1, entityType: 1 }, { unique: true });

export const EcosystemScore =
  mongoose.models.EcosystemScore ||
  mongoose.model<IEcosystemScore>('EcosystemScore', EcosystemScoreSchema);
