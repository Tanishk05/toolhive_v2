import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompany extends Document {
  name: string;
  slug: string;
  logo?: string;
  website?: string;
  founder?: string;
  headquarters?: string;
  country?: string;
  establishedYear?: number;
  description?: string;
  supportEmail?: string;
  supportUrl?: string;
  socialLinks: {
    twitter?: string;
    github?: string;
    linkedin?: string;
    discord?: string;
  };
  organizationId?: mongoose.Types.ObjectId; // Reference to Organization if claimed
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CompanySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    logo: { type: String },
    website: { type: String },
    founder: { type: String },
    headquarters: { type: String },
    country: { type: String },
    establishedYear: { type: Number },
    description: { type: String },
    supportEmail: { type: String },
    supportUrl: { type: String },
    socialLinks: {
      twitter: String,
      github: String,
      linkedin: String,
      discord: String,
    },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
    isVerified: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Text Index for Search
CompanySchema.index({ name: 'text', description: 'text' });

export const Company: Model<ICompany> =
  mongoose.models.Company || mongoose.model<ICompany>('Company', CompanySchema);
