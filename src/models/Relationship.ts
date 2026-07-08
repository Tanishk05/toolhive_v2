import mongoose, { Schema, Document } from 'mongoose';

export type RelationshipType =
  | 'OWNS'
  | 'CREATED_BY'
  | 'BELONGS_TO'
  | 'HAS_TAG'
  | 'USES'
  | 'SUPPORTS'
  | 'INTEGRATES_WITH'
  | 'REQUIRES'
  | 'DEPENDS_ON'
  | 'RECOMMENDED_WITH'
  | 'ALTERNATIVE_TO'
  | 'COMPETES_WITH'
  | 'SIMILAR_TO'
  | 'EXTENDS'
  | 'FORKED_FROM'
  | 'WORKS_WITH'
  | 'USES_MODEL'
  | 'USES_API'
  | 'USES_WORKFLOW'
  | 'USES_PROMPT'
  | 'DEPLOYED_ON'
  | 'HOSTED_ON'
  | 'AVAILABLE_ON'
  | 'RELATED_TO'
  | 'MENTIONED_IN'
  | 'AUTHORED_BY'
  | 'PART_OF'
  | 'CONNECTED_TO'
  | 'FAVORITED_BY'
  | 'REVIEWED_BY'
  | 'COLLECTED_IN'
  | 'TAGGED_WITH'
  | 'APPEARS_IN';

export interface IRelationship extends Document {
  sourceId: mongoose.Types.ObjectId; // Reference to EntityIndex._id
  targetId: mongoose.Types.ObjectId; // Reference to EntityIndex._id
  type: RelationshipType;
  weight: number; // 1 to 10, indicates strength of relationship
  metadata?: {
    confidenceScore?: number;
    strength?: string;
    source?: string;
    provider?: string;
    verified?: boolean;
    reason?: string;
    evidence?: string;
    version?: string;
    status?: string;
    futureAiConfidence?: number;
    [key: string]: any;
  };
  createdAt: Date;
  updatedAt: Date;
}

const RelationshipSchema = new Schema<IRelationship>(
  {
    sourceId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', required: true, index: true },
    targetId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: [
        'OWNS',
        'CREATED_BY',
        'BELONGS_TO',
        'HAS_TAG',
        'USES',
        'SUPPORTS',
        'INTEGRATES_WITH',
        'REQUIRES',
        'DEPENDS_ON',
        'RECOMMENDED_WITH',
        'ALTERNATIVE_TO',
        'COMPETES_WITH',
        'SIMILAR_TO',
        'EXTENDS',
        'FORKED_FROM',
        'WORKS_WITH',
        'USES_MODEL',
        'USES_API',
        'USES_WORKFLOW',
        'USES_PROMPT',
        'DEPLOYED_ON',
        'HOSTED_ON',
        'AVAILABLE_ON',
        'RELATED_TO',
        'MENTIONED_IN',
        'AUTHORED_BY',
        'PART_OF',
        'CONNECTED_TO',
        'FAVORITED_BY',
        'REVIEWED_BY',
        'COLLECTED_IN',
        'TAGGED_WITH',
        'APPEARS_IN',
      ],
      index: true,
    },
    weight: { type: Number, default: 1 },
    metadata: {
      confidenceScore: { type: Number },
      strength: { type: String },
      source: { type: String },
      provider: { type: String },
      verified: { type: Boolean, default: false },
      reason: { type: String },
      evidence: { type: String },
      version: { type: String },
      status: { type: String },
      futureAiConfidence: { type: Number },
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate exact relationships
RelationshipSchema.index({ sourceId: 1, targetId: 1, type: 1 }, { unique: true });

export const Relationship =
  mongoose.models.Relationship || mongoose.model<IRelationship>('Relationship', RelationshipSchema);
