import mongoose, { Schema, Document } from 'mongoose';

export interface IDeveloperProfile extends Document {
  userId: mongoose.Types.ObjectId;
  slug: string; // Used for profile URL

  displayName?: string;
  bio?: string;
  avatar?: string;
  banner?: string;
  location?: string;

  // Links
  website?: string;
  github?: string;
  linkedin?: string;
  x?: string;
  portfolio?: string;

  // Professional
  organization?: mongoose.Types.ObjectId;
  skills: string[];
  interests: string[];
  experienceLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';

  // Tooling Preferences (Ecosystem linkages)
  languages: string[];
  frameworks: string[];
  favoriteModels: mongoose.Types.ObjectId[];
  favoriteTools: mongoose.Types.ObjectId[];

  // Community Metrics
  followers: mongoose.Types.ObjectId[];
  following: mongoose.Types.ObjectId[];

  reputationScore: number;
  expertiseScore: number;

  badges: string[];
  isVerified: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const DeveloperProfileSchema = new Schema<IDeveloperProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },

    displayName: String,
    bio: String,
    avatar: String,
    banner: String,
    location: String,

    website: String,
    github: String,
    linkedin: String,
    x: String,
    portfolio: String,

    organization: { type: Schema.Types.ObjectId, ref: 'Organization' },
    skills: [{ type: String }],
    interests: [{ type: String }],
    experienceLevel: { type: String, enum: ['BEGINNER', 'INTERMEDIATE', 'EXPERT'] },

    languages: [{ type: String }],
    frameworks: [{ type: String }],
    favoriteModels: [{ type: Schema.Types.ObjectId, ref: 'ModelRelease' }],
    favoriteTools: [{ type: Schema.Types.ObjectId, ref: 'Tool' }],

    followers: [{ type: Schema.Types.ObjectId, ref: 'DeveloperProfile' }],
    following: [{ type: Schema.Types.ObjectId, ref: 'DeveloperProfile' }],

    reputationScore: { type: Number, default: 0 },
    expertiseScore: { type: Number, default: 0 },

    badges: [{ type: String }],
    isVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

DeveloperProfileSchema.index({ displayName: 'text', bio: 'text', skills: 'text' });

export const DeveloperProfile =
  mongoose.models.DeveloperProfile ||
  mongoose.model<IDeveloperProfile>('DeveloperProfile', DeveloperProfileSchema);
