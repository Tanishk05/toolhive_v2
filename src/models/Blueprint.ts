import mongoose, { Schema, Document } from 'mongoose';

export interface IBlueprintNode {
  id: string;
  type: 'TRIGGER' | 'LLM' | 'TOOL' | 'MCP_SERVER' | 'MEMORY' | 'WORKFLOW' | 'CONDITION' | 'API';
  data: Record<string, any>;
  position?: { x: number; y: number };
}

export interface IBlueprintEdge {
  id: string;
  source: string; // Node ID
  target: string; // Node ID
  sourceHandle?: string;
  targetHandle?: string;
}

export interface IBlueprint extends Document {
  name: string;
  slug: string;
  description: string;
  version: string;

  nodes: IBlueprintNode[];
  edges: IBlueprintEdge[];
  variables: Record<string, any>; // Expected environment or runtime variables

  createdBy: mongoose.Types.ObjectId; // User or Org ID
  visibility: 'PUBLIC' | 'PRIVATE' | 'UNLISTED';
  isTemplate: boolean; // Differentiates a starter kit from a standard workspace

  forkedFrom?: mongoose.Types.ObjectId; // Original Blueprint ID if this was cloned

  createdAt: Date;
  updatedAt: Date;
}

const BlueprintNodeSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ['TRIGGER', 'LLM', 'TOOL', 'MCP_SERVER', 'MEMORY', 'WORKFLOW', 'CONDITION', 'API'],
    },
    data: { type: Schema.Types.Mixed, default: {} },
    position: { x: Number, y: Number },
  },
  { _id: false }
);

const BlueprintEdgeSchema = new Schema(
  {
    id: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    sourceHandle: String,
    targetHandle: String,
  },
  { _id: false }
);

const BlueprintSchema = new Schema<IBlueprint>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    version: { type: String, default: '1.0.0' },

    nodes: [BlueprintNodeSchema],
    edges: [BlueprintEdgeSchema],
    variables: { type: Schema.Types.Mixed, default: {} },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    visibility: { type: String, enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'], default: 'PRIVATE' },
    isTemplate: { type: Boolean, default: false },

    forkedFrom: { type: Schema.Types.ObjectId, ref: 'Blueprint' },
  },
  {
    timestamps: true,
  }
);

BlueprintSchema.index({ name: 'text', description: 'text' });

export const Blueprint =
  mongoose.models.Blueprint || mongoose.model<IBlueprint>('Blueprint', BlueprintSchema);
