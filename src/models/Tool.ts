import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITool extends Document {
  // --- Basic Information ---
  name: string;
  slug: string;
  tagline?: string;
  description: string;
  shortDescription: string;
  longDescription?: string;
  logo?: string;
  images: string[];
  banner?: string;
  website: string;
  documentation?: string;
  github?: string;
  apiDocumentation?: string;
  demoUrl?: string;
  videoUrl?: string;

  // --- Status & Visibility ---
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'REJECTED' | 'PENDING';
  publishStatus?: string;
  verificationStatus: 'UNVERIFIED' | 'VERIFIED' | 'OFFICIAL';
  visibility: 'PUBLIC' | 'PRIVATE' | 'UNLISTED';
  isFeatured: boolean;
  trending: boolean;
  editorsChoice: boolean;
  openSource: boolean;
  sponsored: boolean;
  isDeleted: boolean;
  launchDate?: Date;
  lastUpdated?: Date;

  // --- Relations ---
  companyId?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;

  // --- Categories & Taxonomy ---
  primaryCategory?: mongoose.Types.ObjectId;
  secondaryCategory?: mongoose.Types.ObjectId;
  categories: mongoose.Types.ObjectId[];
  tags: string[];
  industries: string[];
  useCases: string[];
  userPersonas: string[];

  // --- Pricing ---
  pricing: 'FREE' | 'FREEMIUM' | 'PAID' | 'ENTERPRISE' | 'OPEN_SOURCE' | 'CUSTOM';
  pricingDetails?: {
    plans: {
      name: string;
      monthlyPrice?: number;
      yearlyPrice?: number;
      currency?: string;
    }[];
    freeTrial: boolean;
    moneyBack: boolean;
  };

  // --- Platforms, Features & Integrations ---
  platforms: string[]; // e.g., 'web', 'windows', 'macos', 'linux', 'android', 'ios', 'chromeExtension'
  features: string[];
  integrations: string[];

  // --- AI Information ---
  aiModels: string[]; // Legacy
  ai?: {
    provider?: string;
    supportsLlm?: boolean;
    supportsGpt?: boolean;
    supportsClaude?: boolean;
    supportsGemini?: boolean;
    supportsLocalModels?: boolean;
    supportsMcp?: boolean;
    supportsAiAgents?: boolean;
    supportsAutomation?: boolean;
    promptLibrary?: boolean;
    workflows?: boolean;
  };

  // --- Technical Information ---
  technical?: {
    apiAvailable?: boolean;
    webhook?: boolean;
    sdk?: boolean;
    rateLimits?: string;
    authenticationType?: string;
    programmingLanguages?: string[];
    frameworkSupport?: string[];
  };

  // --- SEO ---
  seo: {
    title?: string;
    description?: string;
    keywords?: string[];
    canonical?: string;
    openGraph?: any;
    twitterCard?: any;
    structuredData?: any;
    faq?: { question: string; answer: string }[];
    metaImage?: string;
  };

  // --- Statistics & Community ---
  ratings: {
    average: number;
    count: number;
  };
  bookmarkCount: number; // Legacy
  popularityScore: number; // Legacy
  stats: {
    views: number;
    clicks: number;
    favorites: number;
    collections: number;
    shares: number;
    reviews: number;
    monthlyVisits: number;
    trendScore: number;
    ctr: number;
  };

  community?: {
    pros?: string[];
    cons?: string[];
    alternatives?: mongoose.Types.ObjectId[];
    tutorials?: string[];
    guides?: string[];
  };

  // --- Admin ---
  metadata: Record<string, any>;
  moderatorNotes?: string;
  auditLogs?: {
    action: string;
    userId: mongoose.Types.ObjectId;
    date: Date;
    notes?: string;
  }[];

  // --- Provenance & Synchronization ---
  providerName?: string;
  providerId?: string;
  originalDataset?: string;
  importVersion?: string;
  lastSyncDate?: Date;
  fingerprint?: string; // Deterministic hash of core content

  // --- Intelligence & Enrichment ---
  completenessScore?: number; // 0-100
  aiEnrichmentStatus?: 'PENDING' | 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

  // --- ToolHive Studio ---
  isToolHiveOriginal?: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const ToolSchema = new Schema<ITool>(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    tagline: { type: String },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    longDescription: { type: String },
    logo: { type: String },
    images: [{ type: String }],
    banner: { type: String },
    website: { type: String, required: true },
    documentation: { type: String },
    github: { type: String },
    apiDocumentation: { type: String },
    demoUrl: { type: String },
    videoUrl: { type: String },

    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'REJECTED', 'PENDING'],
      default: 'DRAFT',
      index: true,
    },
    publishStatus: { type: String },
    verificationStatus: {
      type: String,
      enum: ['UNVERIFIED', 'VERIFIED', 'OFFICIAL'],
      default: 'UNVERIFIED',
    },
    visibility: {
      type: String,
      enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'],
      default: 'PUBLIC',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    trending: { type: Boolean, default: false, index: true },
    editorsChoice: { type: Boolean, default: false, index: true },
    openSource: { type: Boolean, default: false },
    sponsored: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false, index: true },
    launchDate: { type: Date },
    lastUpdated: { type: Date },

    companyId: { type: Schema.Types.ObjectId, ref: 'Company', index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    primaryCategory: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    secondaryCategory: { type: Schema.Types.ObjectId, ref: 'Category' },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category', index: true }],
    tags: [{ type: String, index: true }],
    industries: [{ type: String }],
    useCases: [{ type: String }],
    userPersonas: [{ type: String }],

    pricing: {
      type: String,
      enum: ['FREE', 'FREEMIUM', 'PAID', 'ENTERPRISE', 'OPEN_SOURCE', 'CUSTOM'],
      required: true,
      index: true,
    },
    pricingDetails: {
      plans: [
        {
          name: { type: String },
          monthlyPrice: { type: Number },
          yearlyPrice: { type: Number },
          currency: { type: String, default: 'USD' },
        },
      ],
      freeTrial: { type: Boolean, default: false },
      moneyBack: { type: Boolean, default: false },
    },

    platforms: [{ type: String, index: true }],
    features: [{ type: String }],
    integrations: [{ type: String }],

    aiModels: [{ type: String }],
    ai: {
      provider: { type: String },
      supportsLlm: { type: Boolean, default: false },
      supportsGpt: { type: Boolean, default: false },
      supportsClaude: { type: Boolean, default: false },
      supportsGemini: { type: Boolean, default: false },
      supportsLocalModels: { type: Boolean, default: false },
      supportsMcp: { type: Boolean, default: false, index: true },
      supportsAiAgents: { type: Boolean, default: false },
      supportsAutomation: { type: Boolean, default: false },
      promptLibrary: { type: Boolean, default: false },
      workflows: { type: Boolean, default: false },
    },

    technical: {
      apiAvailable: { type: Boolean, default: false },
      webhook: { type: Boolean, default: false },
      sdk: { type: Boolean, default: false },
      rateLimits: { type: String },
      authenticationType: { type: String },
      programmingLanguages: [{ type: String }],
      frameworkSupport: [{ type: String }],
    },

    seo: {
      title: { type: String },
      description: { type: String },
      keywords: [{ type: String }],
      canonical: { type: String },
      openGraph: { type: Map, of: Schema.Types.Mixed },
      twitterCard: { type: Map, of: Schema.Types.Mixed },
      structuredData: { type: Map, of: Schema.Types.Mixed },
      faq: [
        {
          question: { type: String },
          answer: { type: String },
        },
      ],
      metaImage: { type: String },
    },

    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    bookmarkCount: { type: Number, default: 0, index: true },
    popularityScore: { type: Number, default: 0, index: true },
    stats: {
      views: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      favorites: { type: Number, default: 0 },
      collections: { type: Number, default: 0 },
      shares: { type: Number, default: 0 },
      reviews: { type: Number, default: 0 },
      monthlyVisits: { type: Number, default: 0 },
      trendScore: { type: Number, default: 0, index: true },
      ctr: { type: Number, default: 0 },
    },

    community: {
      pros: [{ type: String }],
      cons: [{ type: String }],
      alternatives: [{ type: Schema.Types.ObjectId, ref: 'Tool' }],
      tutorials: [{ type: String }],
      guides: [{ type: String }],
    },

    metadata: { type: Map, of: Schema.Types.Mixed },
    moderatorNotes: { type: String },
    auditLogs: [
      {
        action: { type: String },
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        date: { type: Date, default: Date.now },
        notes: { type: String },
        previousState: { type: Schema.Types.Mixed }, // Used for rollbacks
      },
    ],

    providerName: { type: String, index: true },
    providerId: { type: String, index: true },
    originalDataset: { type: String },
    importVersion: { type: String },
    lastSyncDate: { type: Date },
    fingerprint: { type: String, index: true },

    completenessScore: { type: Number, default: 0, index: true },
    aiEnrichmentStatus: {
      type: String,
      enum: ['PENDING', 'QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED'],
      default: 'PENDING',
      index: true,
    },

    isToolHiveOriginal: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Advanced Production-Grade Compound Indexes
ToolSchema.index({ status: 1, isDeleted: 1, popularityScore: -1 }); // Default catalog sorting
ToolSchema.index({ status: 1, isDeleted: 1, 'stats.trendScore': -1 }); // Trending sorting
ToolSchema.index({ pricing: 1, 'ratings.average': -1 }); // Pricing filters
ToolSchema.index({ primaryCategory: 1, 'stats.trendScore': -1 }); // Category browsing
ToolSchema.index({ 'ai.supportsMcp': 1 }); // MCP specific queries
ToolSchema.index(
  {
    name: 'text',
    tagline: 'text',
    shortDescription: 'text',
    tags: 'text',
  },
  {
    weights: {
      name: 10,
      tagline: 5,
      tags: 5,
      shortDescription: 2,
    },
    name: 'UniversalToolSearchIndex',
  }
);

export const Tool: Model<ITool> = mongoose.models.Tool || mongoose.model<ITool>('Tool', ToolSchema);
