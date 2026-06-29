import mongoose, { Schema, Document } from 'mongoose';

export type EntityType =
  | 'TOOL'
  | 'COMPANY'
  | 'MODEL'
  | 'API'
  | 'PROMPT'
  | 'WORKFLOW'
  | 'TEMPLATE'
  | 'PACK'
  | 'AGENT'
  | 'COLLECTION'
  | 'USER'
  | 'CATEGORY'
  | 'PROVIDER'
  | 'DEVELOPER'
  | 'ORGANIZATION'
  | 'TEAM'
  | 'PROJECT'
  | 'POST'
  | 'MCP_SERVER'
  | 'BLUEPRINT';

export interface IEntityIndex extends Document {
  entityId: mongoose.Types.ObjectId; // Reference to the actual document in its collection
  type: EntityType;
  slug: string;
  title: string;
  description?: string;
  image?: string;
  url?: string; // e.g., tool website

  // Graph & Search Metrics
  popularity: number;
  views: number;
  likes: number;
  bookmarks: number;
  verified: boolean;

  tags: string[]; // For semantic similarity and easy search

  createdAt: Date;
  updatedAt: Date;
}

const EntityIndexSchema = new Schema<IEntityIndex>(
  {
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: [
        'TOOL',
        'COMPANY',
        'MODEL',
        'API',
        'PROMPT',
        'WORKFLOW',
        'TEMPLATE',
        'PACK',
        'AGENT',
        'COLLECTION',
        'USER',
        'CATEGORY',
        'PROVIDER',
        'DEVELOPER',
        'ORGANIZATION',
        'TEAM',
        'PROJECT',
        'POST',
        'MCP_SERVER',
        'BLUEPRINT',
      ],
      index: true,
    },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true, index: 'text' },
    description: { type: String },
    image: { type: String },
    url: { type: String },

    popularity: { type: Number, default: 0, index: true },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    bookmarks: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },

    tags: [{ type: String, index: true }],
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure one index per actual entity
EntityIndexSchema.index({ entityId: 1, type: 1 }, { unique: true });

export const EntityIndex =
  mongoose.models.EntityIndex || mongoose.model<IEntityIndex>('EntityIndex', EntityIndexSchema);
