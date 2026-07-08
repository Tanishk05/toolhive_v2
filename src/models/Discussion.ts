import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDiscussion extends Document {
  toolId?: mongoose.Types.ObjectId; // Optional: Can be attached to a specific tool
  categoryId?: string; // Optional: General ecosystem category
  userId: string; // Auth ID
  type: 'QUESTION' | 'TUTORIAL' | 'ANNOUNCEMENT' | 'DISCUSSION';
  title: string;
  content: string; // Markdown supported
  tags: string[];
  upvotes: number;
  viewCount: number;
  replyCount: number;
  isPinned: boolean;
  acceptedAnswerId?: mongoose.Types.ObjectId;
  officialResponse?: {
    userId: string;
    content: string;
    respondedAt: Date;
  };
  status: 'PUBLISHED' | 'PENDING' | 'REJECTED' | 'SOFT_DELETED';
  createdAt: Date;
  updatedAt: Date;
}

const DiscussionSchema = new Schema<IDiscussion>(
  {
    toolId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', index: true },
    categoryId: { type: String, index: true },
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['QUESTION', 'TUTORIAL', 'ANNOUNCEMENT', 'DISCUSSION'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 20000 }, // Allows for deep markdown tutorials
    tags: [{ type: String, maxlength: 50 }],
    upvotes: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    replyCount: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    acceptedAnswerId: { type: Schema.Types.ObjectId, ref: 'Reply' }, // Assuming a Reply schema will exist
    officialResponse: {
      userId: { type: String },
      content: { type: String, maxlength: 2000 },
      respondedAt: { type: Date },
    },
    status: {
      type: String,
      enum: ['PUBLISHED', 'PENDING', 'REJECTED', 'SOFT_DELETED'],
      default: 'PUBLISHED',
      index: true,
    },
  },
  { timestamps: true }
);

// Full text search index on discussions
DiscussionSchema.index({ title: 'text', content: 'text', tags: 'text' });

export const Discussion: Model<IDiscussion> =
  mongoose.models.Discussion || mongoose.model<IDiscussion>('Discussion', DiscussionSchema);
