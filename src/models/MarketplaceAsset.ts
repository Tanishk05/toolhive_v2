import mongoose, { Schema, Document, Model } from 'mongoose';

export type AssetType =
  | 'PROMPT_PACK'
  | 'WORKFLOW_TEMPLATE'
  | 'MCP_SERVER'
  | 'AI_AGENT'
  | 'INTEGRATION'
  | 'CLI_TOOL'
  | 'SDK'
  | 'PLUGIN';

export interface IMarketplaceAsset extends Document {
  title: string;
  slug: string;
  description: string;
  type: AssetType;

  authorId: string; // Auth User ID
  companyId?: mongoose.Types.ObjectId; // Optional: If published officially by a vendor
  supportedToolIds: mongoose.Types.ObjectId[]; // Tools this asset works with

  tags: string[];
  license: string; // e.g., MIT, Commercial

  // Monetization Prep
  pricingModel: 'FREE' | 'PAID' | 'SUBSCRIPTION';
  priceCents: number;

  // Media
  screenshots: string[];
  documentationUrl?: string;

  // Lifecycle
  status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'ARCHIVED';
  isVerified: boolean; // Passed security/quality audit

  // Polymorphic Details
  promptDetails?: {
    supportedModels: string[];
    variables: string[];
    exampleOutputs: string[];
  };

  workflowDetails?: {
    steps: { name: string; description: string }[];
    complexity: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    estimatedSetupMinutes: number;
  };

  mcpDetails?: {
    capabilities: string[];
    authType: 'NONE' | 'OAUTH' | 'API_KEY';
  };

  // Metrics (Synced with EntityIndex)
  downloads: number;
  popularity: number;

  createdAt: Date;
  updatedAt: Date;
}

const MarketplaceAssetSchema = new Schema<IMarketplaceAsset>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true, maxlength: 5000 },
    type: { type: String, required: true, index: true },

    authorId: { type: String, required: true, index: true },
    companyId: { type: Schema.Types.ObjectId, ref: 'EntityIndex' },
    supportedToolIds: [{ type: Schema.Types.ObjectId, ref: 'EntityIndex', index: true }],

    tags: [{ type: String, index: true }],
    license: { type: String, default: 'MIT' },

    pricingModel: { type: String, enum: ['FREE', 'PAID', 'SUBSCRIPTION'], default: 'FREE' },
    priceCents: { type: Number, default: 0 },

    screenshots: [{ type: String }],
    documentationUrl: { type: String },

    status: {
      type: String,
      enum: ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    isVerified: { type: Boolean, default: false },

    promptDetails: {
      supportedModels: [{ type: String }],
      variables: [{ type: String }],
      exampleOutputs: [{ type: String }],
    },

    workflowDetails: {
      steps: [{ name: String, description: String }],
      complexity: { type: String, enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] },
      estimatedSetupMinutes: { type: Number },
    },

    mcpDetails: {
      capabilities: [{ type: String }],
      authType: { type: String, enum: ['NONE', 'OAUTH', 'API_KEY'] },
    },

    downloads: { type: Number, default: 0 },
    popularity: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const MarketplaceAsset: Model<IMarketplaceAsset> =
  mongoose.models.MarketplaceAsset ||
  mongoose.model<IMarketplaceAsset>('MarketplaceAsset', MarketplaceAssetSchema);
