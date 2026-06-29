import mongoose, { Schema, Document } from 'mongoose';

export type CommunityPostType = 'DISCUSSION' | 'QUESTION' | 'TUTORIAL' | 'PROJECT';

export interface ICommunityPost extends Document {
  type: CommunityPostType;

  title: string;
  slug: string;
  content: string; // Markdown / Rich text

  // The creator (could be a User or Organization, but generally a User)
  authorId: mongoose.Types.ObjectId;
  organizationId?: mongoose.Types.ObjectId; // If posted on behalf of an Org

  // Universal Graph Linkages (Entities discussed in this post)
  linkedEntities: {
    entityId: mongoose.Types.ObjectId;
    type: string; // e.g., 'AGENT', 'MCP_SERVER', 'MODEL'
  }[];

  // Type-specific attributes
  // Q&A
  bountyAmount?: number;
  acceptedAnswerId?: mongoose.Types.ObjectId;

  // Project / Tutorial
  repositoryUrl?: string;
  demoUrl?: string;

  // AI Knowledge Engine (Phase 13.6.1 prep)
  aiSummary?: string;
  extractedKnowledgeTags?: string[];

  // Engagement
  upvotes: number;
  views: number;
  replyCount: number;

  tags: string[];

  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'FLAGGED';

  createdAt: Date;
  updatedAt: Date;
}

const CommunityPostSchema = new Schema<ICommunityPost>(
  {
    type: {
      type: String,
      required: true,
      enum: ['DISCUSSION', 'QUESTION', 'TUTORIAL', 'PROJECT'],
      index: true,
    },

    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    content: { type: String, required: true },

    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization' },

    linkedEntities: [
      {
        entityId: { type: Schema.Types.ObjectId, required: true },
        type: { type: String, required: true },
      },
    ],

    bountyAmount: Number,
    acceptedAnswerId: { type: Schema.Types.ObjectId }, // Would ref a CommunityReply schema in the future

    repositoryUrl: String,
    demoUrl: String,

    aiSummary: String,
    extractedKnowledgeTags: [{ type: String }],

    upvotes: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    replyCount: { type: Number, default: 0 },

    tags: [{ type: String, index: true }],

    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'FLAGGED'],
      default: 'PUBLISHED',
    },
  },
  {
    timestamps: true,
  }
);

CommunityPostSchema.index({ title: 'text', content: 'text', tags: 'text' });

export const CommunityPost =
  mongoose.models.CommunityPost ||
  mongoose.model<ICommunityPost>('CommunityPost', CommunityPostSchema);
