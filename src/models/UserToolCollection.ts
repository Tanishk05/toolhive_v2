import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * UserToolCollection Model
 *
 * Allows authenticated users to create named collections of free utility tools.
 * Tools are referenced by slug (string) since they are statically defined.
 * Collections persist across devices via MongoDB.
 */
export interface IUserToolCollection extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  toolSlugs: string[];
  isPinned: boolean;
  color?: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserToolCollectionSchema = new Schema<IUserToolCollection>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, trim: true, index: true },
    description: { type: String, trim: true, maxlength: 500 },
    toolSlugs: [{ type: String, trim: true }],
    isPinned: { type: Boolean, default: false },
    color: { type: String, trim: true },
    icon: { type: String, trim: true },
  },
  { timestamps: true }
);

// A user cannot have two collections with the same slug
UserToolCollectionSchema.index({ userId: 1, slug: 1 }, { unique: true });

// Fast lookup for pinned collections
UserToolCollectionSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });

export const UserToolCollection: Model<IUserToolCollection> =
  mongoose.models.UserToolCollection ||
  mongoose.model<IUserToolCollection>('UserToolCollection', UserToolCollectionSchema);
