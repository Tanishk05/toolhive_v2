import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICollection extends Document {
  userId: string; // Auth ID
  title: string;
  slug: string;
  description: string;
  toolIds: mongoose.Types.ObjectId[];
  isPublic: boolean;
  tags: string[];
  viewCount: number;
  upvotes: number;
  followerCount: number;
  featured: boolean; // Editor's pick or highly trusted
  status: 'PUBLISHED' | 'DRAFT' | 'SOFT_DELETED';
  createdAt: Date;
  updatedAt: Date;
}

const CollectionSchema = new Schema<ICollection>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true, maxlength: 2000 },
    toolIds: [{ type: Schema.Types.ObjectId, ref: 'EntityIndex' }],
    isPublic: { type: Boolean, default: false, index: true },
    tags: [{ type: String, maxlength: 50 }],
    viewCount: { type: Number, default: 0 },
    upvotes: { type: Number, default: 0 },
    followerCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['PUBLISHED', 'DRAFT', 'SOFT_DELETED'],
      default: 'DRAFT',
      index: true,
    },
  },
  { timestamps: true }
);

CollectionSchema.index({ title: 'text', description: 'text', tags: 'text' });

export const Collection: Model<ICollection> =
  mongoose.models.Collection || mongoose.model<ICollection>('Collection', CollectionSchema);
