import mongoose, { Schema, Document } from 'mongoose';

export interface IResearchPaper extends Document {
  title: string;
  slug: string;

  authors: string[];
  institution?: string;
  conference?: string; // E.g. 'NeurIPS 2025', 'ICML 2026'
  journal?: string;

  arxivId?: string;
  doi?: string;
  paperUrl: string;

  abstract: string;
  keywords: string[];

  // Ecosystem connections
  relatedModels: mongoose.Types.ObjectId[];
  relatedDatasets: string[];
  codeUrl?: string; // GitHub link
  license?: string;

  topics: string[]; // E.g. ['reasoning', 'multimodal', 'agents']

  citationCount: number;
  publishedAt: Date;

  // AI-generated
  aiSummary?: string;

  status: 'INDEXED' | 'REVIEWED' | 'FEATURED';

  createdAt: Date;
  updatedAt: Date;
}

const ResearchPaperSchema = new Schema<IResearchPaper>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },

    authors: [{ type: String }],
    institution: String,
    conference: String,
    journal: String,

    arxivId: { type: String, unique: true, sparse: true },
    doi: { type: String, unique: true, sparse: true },
    paperUrl: { type: String, required: true },

    abstract: { type: String, required: true },
    keywords: [{ type: String, index: true }],

    relatedModels: [{ type: Schema.Types.ObjectId, ref: 'ModelWorkspace' }],
    relatedDatasets: [{ type: String }],
    codeUrl: String,
    license: String,

    topics: [{ type: String, index: true }],

    citationCount: { type: Number, default: 0 },
    publishedAt: { type: Date, required: true, index: true },

    aiSummary: String,

    status: { type: String, enum: ['INDEXED', 'REVIEWED', 'FEATURED'], default: 'INDEXED' },
  },
  {
    timestamps: true,
  }
);

ResearchPaperSchema.index({ title: 'text', abstract: 'text', keywords: 'text' });

export const ResearchPaper =
  mongoose.models.ResearchPaper ||
  mongoose.model<IResearchPaper>('ResearchPaper', ResearchPaperSchema);
