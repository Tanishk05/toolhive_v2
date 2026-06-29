import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IEdge extends Document {
  sourceId: Types.ObjectId;
  targetId: Types.ObjectId;
  sourceType: 'Tool' | 'Workflow' | 'Collection' | 'Category' | 'Industry';
  targetType: 'Tool' | 'Workflow' | 'Collection' | 'Category' | 'Industry';
  relationship: 'COMPATIBLE_WITH' | 'ALTERNATIVE_TO' | 'PART_OF' | 'BELONGS_TO' | 'INTEGRATES_WITH';
  weight: number; // 0.0 to 1.0 representing strength of relationship
  metadata?: Record<string, any>; // extra info e.g., integration quality
}

const edgeSchema = new Schema<IEdge>(
  {
    sourceId: { type: Schema.Types.ObjectId, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    sourceType: { type: String, required: true },
    targetType: { type: String, required: true },
    relationship: { type: String, required: true },
    weight: { type: Number, default: 0.5, min: 0, max: 1 },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// Indexes for fast traversal
edgeSchema.index({ sourceId: 1, relationship: 1 });
edgeSchema.index({ targetId: 1, relationship: 1 });

export const Edge = mongoose.models.Edge || mongoose.model<IEdge>('Edge', edgeSchema);
