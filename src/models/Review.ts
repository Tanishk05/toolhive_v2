import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IReview extends Document {
  toolId: mongoose.Types.ObjectId;
  userId: string; // Auth ID
  rating: number; // 1-5
  title: string;
  content: string;
  pros?: string[];
  cons?: string[];
  useCases?: string[];
  experienceLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';
  verifiedPurchase: boolean;
  upvotes: number;
  downvotes: number;
  officialResponse?: {
    userId: string;
    content: string;
    respondedAt: Date;
  };
  status: 'PUBLISHED' | 'PENDING' | 'REJECTED' | 'SOFT_DELETED';
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    toolId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', required: true, index: true },
    userId: { type: String, required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    content: { type: String, required: true, maxlength: 5000 },
    pros: [{ type: String, maxlength: 100 }],
    cons: [{ type: String, maxlength: 100 }],
    useCases: [{ type: String, maxlength: 100 }],
    experienceLevel: { type: String, enum: ['BEGINNER', 'INTERMEDIATE', 'EXPERT'] },
    verifiedPurchase: { type: Boolean, default: false },
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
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

// Prevent users from reviewing the same tool twice
ReviewSchema.index({ toolId: 1, userId: 1 }, { unique: true });

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
