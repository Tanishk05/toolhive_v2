import mongoose, { Schema, Document } from 'mongoose';

export type RelationshipType =
  | 'CREATED_BY'
  | 'USES_MODEL'
  | 'USES_API'
  | 'ALTERNATIVE_TO'
  | 'INTEGRATES_WITH'
  | 'BELONGS_TO'
  | 'TAGGED_WITH'
  | 'APPEARS_IN'
  | 'SUPPORTS';

export interface IRelationship extends Document {
  sourceId: mongoose.Types.ObjectId; // Reference to EntityIndex._id
  targetId: mongoose.Types.ObjectId; // Reference to EntityIndex._id
  type: RelationshipType;
  weight: number; // 1 to 10, indicates strength of relationship
  metadata?: Record<string, any>;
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
        'CREATED_BY',
        'USES_MODEL',
        'USES_API',
        'ALTERNATIVE_TO',
        'INTEGRATES_WITH',
        'BELONGS_TO',
        'TAGGED_WITH',
        'APPEARS_IN',
        'SUPPORTS',
      ],
      index: true,
    },
    weight: { type: Number, default: 1 },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate exact relationships
RelationshipSchema.index({ sourceId: 1, targetId: 1, type: 1 }, { unique: true });

export const Relationship =
  mongoose.models.Relationship || mongoose.model<IRelationship>('Relationship', RelationshipSchema);
