import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  name: string;
  emailVerified?: Date;
  password?: string;
  image?: string;
  role:
    | 'GUEST'
    | 'USER'
    | 'PREMIUM_USER'
    | 'VERIFIED_CREATOR'
    | 'AUTHOR'
    | 'SUPPORT'
    | 'ANALYTICS_VIEWER'
    | 'MODERATOR'
    | 'EDITOR'
    | 'PLATFORM_ADMIN'
    | 'SUPER_ADMIN';
  preferences: {
    theme?: 'light' | 'dark' | 'system';
    emailNotifications?: boolean;
  };
  onboardingStatus: 'PENDING' | 'COMPLETED';
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    emailVerified: { type: Date },
    password: { type: String, select: false }, // Avoid selecting password by default
    image: { type: String },
    role: {
      type: String,
      enum: [
        'GUEST',
        'USER',
        'PREMIUM_USER',
        'VERIFIED_CREATOR',
        'AUTHOR',
        'SUPPORT',
        'ANALYTICS_VIEWER',
        'MODERATOR',
        'EDITOR',
        'PLATFORM_ADMIN',
        'SUPER_ADMIN',
      ],
      default: 'USER',
      index: true,
    },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      emailNotifications: { type: Boolean, default: true },
    },
    onboardingStatus: { type: String, enum: ['PENDING', 'COMPLETED'], default: 'PENDING' },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// --- Category Model ---
export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  parent?: mongoose.Types.ObjectId;
  icon?: string;
  color?: string;
  seo: {
    title?: string;
    description?: string;
  };
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    parent: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    icon: { type: String },
    color: { type: String },
    seo: {
      title: { type: String },
      description: { type: String },
    },
  },
  { timestamps: true }
);

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);

// --- Tag Model ---
export interface ITag extends Document {
  name: string;
  slug: string;
}

const TagSchema = new Schema<ITag>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true }
);

export const Tag: Model<ITag> = mongoose.models.Tag || mongoose.model<ITag>('Tag', TagSchema);

// --- FeatureFlag Model ---
export interface IFeatureFlag extends Document {
  key: string;
  isEnabled: boolean;
  description?: string;
  targetUsers?: string[]; // Array of User IDs
}

const FeatureFlagSchema = new Schema<IFeatureFlag>(
  {
    key: { type: String, required: true, unique: true, index: true },
    isEnabled: { type: Boolean, default: false },
    description: { type: String },
    targetUsers: [{ type: String }],
  },
  { timestamps: true }
);

export const FeatureFlag: Model<IFeatureFlag> =
  mongoose.models.FeatureFlag || mongoose.model<IFeatureFlag>('FeatureFlag', FeatureFlagSchema);

// --- SiteSettings Model ---
export interface ISiteSettings extends Document {
  homepageTitle: string;
  announcementBanner?: {
    text: string;
    link?: string;
    isActive: boolean;
  };
  contactEmail: string;
  socialLinks: Record<string, string>;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    homepageTitle: { type: String, required: true, default: 'ToolHive - AI Operating System' },
    announcementBanner: {
      text: { type: String },
      link: { type: String },
      isActive: { type: Boolean, default: false },
    },
    contactEmail: { type: String, required: true, default: 'hello@toolhive.com' },
    socialLinks: { type: Map, of: String },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
