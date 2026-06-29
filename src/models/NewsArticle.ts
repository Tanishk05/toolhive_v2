import mongoose, { Schema, Document } from 'mongoose';

export interface INewsArticle extends Document {
  title: string;
  slug: string;
  summary: string;
  content: string;

  source: string; // E.g. 'The Verge', 'TechCrunch', 'arXiv blog'
  sourceUrl: string;
  author?: string;
  publishedAt: Date;
  language: string;

  categories: string[]; // E.g. ['LLM', 'Open Source', 'Funding']
  topics: string[]; // Fine-grained: ['reasoning', 'chain-of-thought']

  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  importance: number; // 1-10 scale
  trustScore: number; // 0-100

  // Universal Graph Linkages
  relatedEntities: {
    entityId: mongoose.Types.ObjectId;
    type: string; // 'MODEL', 'COMPANY', 'AGENT', etc.
    name: string;
  }[];

  // AI-generated digest
  aiDigest?: {
    keyTakeaways: string[];
    affectedEcosystem: string[];
    recommendedActions: string[];
  };

  citations: string[];

  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

  createdAt: Date;
  updatedAt: Date;
}

const NewsArticleSchema = new Schema<INewsArticle>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true },
    content: { type: String, required: true },

    source: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    author: String,
    publishedAt: { type: Date, required: true, index: true },
    language: { type: String, default: 'en' },

    categories: [{ type: String, index: true }],
    topics: [{ type: String, index: true }],

    sentiment: { type: String, enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'], default: 'NEUTRAL' },
    importance: { type: Number, min: 1, max: 10, default: 5 },
    trustScore: { type: Number, min: 0, max: 100, default: 50 },

    relatedEntities: [
      {
        entityId: { type: Schema.Types.ObjectId },
        type: { type: String },
        name: { type: String },
      },
    ],

    aiDigest: {
      keyTakeaways: [{ type: String }],
      affectedEcosystem: [{ type: String }],
      recommendedActions: [{ type: String }],
    },

    citations: [{ type: String }],

    status: { type: String, enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'], default: 'PUBLISHED' },
  },
  {
    timestamps: true,
  }
);

NewsArticleSchema.index({ title: 'text', summary: 'text', content: 'text' });

export const NewsArticle =
  mongoose.models.NewsArticle || mongoose.model<INewsArticle>('NewsArticle', NewsArticleSchema);
