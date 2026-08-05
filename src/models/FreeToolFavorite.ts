import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * FreeToolFavorite Model
 *
 * Tracks which free utility tools a user has favorited.
 * Free tools are identified by slug (string) rather than ObjectId
 * since they are statically defined in config, not stored in the database.
 */
export interface IFreeToolFavorite extends Document {
  userId: mongoose.Types.ObjectId;
  toolSlug: string;
  createdAt: Date;
}

const FreeToolFavoriteSchema = new Schema<IFreeToolFavorite>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    toolSlug: { type: String, required: true, trim: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Prevent duplicate favorites — a user can only favorite a tool once
FreeToolFavoriteSchema.index({ userId: 1, toolSlug: 1 }, { unique: true });

export const FreeToolFavorite: Model<IFreeToolFavorite> =
  mongoose.models.FreeToolFavorite ||
  mongoose.model<IFreeToolFavorite>('FreeToolFavorite', FreeToolFavoriteSchema);
