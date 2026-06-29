import mongoose, { Schema, Document, Model } from 'mongoose';

// --- Tool Model ---
export interface ITool extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  logo?: string;
  images: string[];
  website: string;
  pricing: 'FREE' | 'FREEMIUM' | 'PAID' | 'ENTERPRISE' | 'OPEN_SOURCE';
  categories: mongoose.Types.ObjectId[];
  tags: string[]; // Store Tag slugs or names directly for faster reads
  features: string[];
  integrations: string[];
  platforms: string[];
  industries: string[];
  aiModels: string[];
  ratings: {
    average: number;
    count: number;
  };
  bookmarkCount: number;
  popularityScore: number;
  seo: {
    title?: string;
    description?: string;
  };
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isFeatured: boolean;
  verificationStatus: 'UNVERIFIED' | 'VERIFIED' | 'OFFICIAL';
  createdBy: mongoose.Types.ObjectId;
  metadata: Record<string, any>;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ToolSchema = new Schema<ITool>(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    logo: { type: String },
    images: [{ type: String }],
    website: { type: String, required: true },
    pricing: {
      type: String,
      enum: ['FREE', 'FREEMIUM', 'PAID', 'ENTERPRISE', 'OPEN_SOURCE'],
      required: true,
      index: true,
    },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category', index: true }],
    tags: [{ type: String, index: true }],
    features: [{ type: String }],
    integrations: [{ type: String }],
    platforms: [{ type: String }],
    industries: [{ type: String }],
    aiModels: [{ type: String }],
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    bookmarkCount: { type: Number, default: 0, index: true },
    popularityScore: { type: Number, default: 0, index: true },
    seo: {
      title: { type: String },
      description: { type: String },
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    verificationStatus: {
      type: String,
      enum: ['UNVERIFIED', 'VERIFIED', 'OFFICIAL'],
      default: 'UNVERIFIED',
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    metadata: { type: Map, of: Schema.Types.Mixed },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Text Index for Search
ToolSchema.index({ name: 'text', description: 'text', shortDescription: 'text', tags: 'text' });

export const Tool: Model<ITool> = mongoose.models.Tool || mongoose.model<ITool>('Tool', ToolSchema);

// --- Workflow Model ---
export interface IWorkflow extends Document {
  title: string;
  slug: string;
  description: string;
  steps: {
    title: string;
    description: string;
    toolsUsed: mongoose.Types.ObjectId[];
  }[];
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  timeSaved?: string;
  estimatedROI?: string;
  alternatives: mongoose.Types.ObjectId[]; // Array of Workflow IDs
  useCases: string[];
  industries: string[];
  images: string[];
  videos: string[];
  authorId: mongoose.Types.ObjectId;
  ratings: {
    average: number;
    count: number;
  };
  bookmarkCount: number;
  seo: {
    title?: string;
    description?: string;
  };
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  metadata: Record<string, any>;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WorkflowSchema = new Schema<IWorkflow>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    steps: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        toolsUsed: [{ type: Schema.Types.ObjectId, ref: 'Tool' }],
      },
    ],
    difficulty: { type: String, enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'], required: true },
    timeSaved: { type: String },
    estimatedROI: { type: String },
    alternatives: [{ type: Schema.Types.ObjectId, ref: 'Workflow' }],
    useCases: [{ type: String }],
    industries: [{ type: String }],
    images: [{ type: String }],
    videos: [{ type: String }],
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    bookmarkCount: { type: Number, default: 0, index: true },
    seo: {
      title: { type: String },
      description: { type: String },
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    metadata: { type: Map, of: Schema.Types.Mixed },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Workflow: Model<IWorkflow> =
  mongoose.models.Workflow || mongoose.model<IWorkflow>('Workflow', WorkflowSchema);

// --- Collection Model ---
export interface ICollection extends Document {
  name: string;
  slug: string;
  description?: string;
  banner?: string;
  cover?: string;
  tools: mongoose.Types.ObjectId[];
  workflows: mongoose.Types.ObjectId[];
  ownerId: mongoose.Types.ObjectId;
  followers: mongoose.Types.ObjectId[]; // User IDs
  visibility: 'PUBLIC' | 'PRIVATE' | 'TEAM';
  likeCount: number;
  isFeatured: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CollectionSchema = new Schema<ICollection>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    banner: { type: String },
    cover: { type: String },
    tools: [{ type: Schema.Types.ObjectId, ref: 'Tool' }],
    workflows: [{ type: Schema.Types.ObjectId, ref: 'Workflow' }],
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    visibility: {
      type: String,
      enum: ['PUBLIC', 'PRIVATE', 'TEAM'],
      default: 'PRIVATE',
      index: true,
    },
    likeCount: { type: Number, default: 0, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Collection: Model<ICollection> =
  mongoose.models.Collection || mongoose.model<ICollection>('Collection', CollectionSchema);

// --- Blog Model ---
export interface IBlog extends Document {
  title: string;
  slug: string;
  content: string; // MDX / HTML
  excerpt?: string;
  featuredImage?: string;
  authorId: mongoose.Types.ObjectId;
  categories: mongoose.Types.ObjectId[];
  tags: string[];
  seo: {
    title?: string;
    description?: string;
    canonicalUrl?: string;
  };
  readingTime?: number;
  relatedArticles: mongoose.Types.ObjectId[];
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt?: Date;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    content: { type: String, required: true },
    excerpt: { type: String },
    featuredImage: { type: String },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category', index: true }],
    tags: [{ type: String, index: true }],
    seo: {
      title: { type: String },
      description: { type: String },
      canonicalUrl: { type: String },
    },
    readingTime: { type: Number },
    relatedArticles: [{ type: Schema.Types.ObjectId, ref: 'Blog' }],
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    publishedAt: { type: Date },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Blog: Model<IBlog> = mongoose.models.Blog || mongoose.model<IBlog>('Blog', BlogSchema);
