import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUserProfile extends Document {
  userId: string; // References the auth system user ID
  username: string; // Unique handle
  bio?: string;
  role: 'USER' | 'MODERATOR' | 'ADMIN' | 'COMPANY_REP';
  companyId?: mongoose.Types.ObjectId; // If they are a verified company rep

  // Public links
  website?: string;
  githubUrl?: string;
  linkedinUrl?: string;

  // Reputation & Gamification
  reputationScore: number;
  badges: string[];

  // Activity metrics
  reviewCount: number;
  discussionCount: number;
  collectionCount: number;

  // Trust & Safety
  moderationStrikes: number;
  isBanned: boolean;
  isVerified: boolean; // Confirmed email and identity (if expert)

  createdAt: Date;
  updatedAt: Date;
}

const UserProfileSchema = new Schema<IUserProfile>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, unique: true, index: true, trim: true },
    bio: { type: String, maxlength: 500 },
    role: {
      type: String,
      enum: ['USER', 'MODERATOR', 'ADMIN', 'COMPANY_REP'],
      default: 'USER',
      index: true,
    },
    companyId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', index: true },

    website: { type: String },
    githubUrl: { type: String },
    linkedinUrl: { type: String },

    reputationScore: { type: Number, default: 0, index: true }, // Index for leaderboards
    badges: [{ type: String }],

    reviewCount: { type: Number, default: 0 },
    discussionCount: { type: Number, default: 0 },
    collectionCount: { type: Number, default: 0 },

    moderationStrikes: { type: Number, default: 0 },
    isBanned: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserProfile: Model<IUserProfile> =
  mongoose.models.UserProfile || mongoose.model<IUserProfile>('UserProfile', UserProfileSchema);
