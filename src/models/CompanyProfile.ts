import mongoose, { Schema, Document, Model } from 'mongoose';

export type CompanyRole = 'OWNER' | 'ADMIN' | 'EDITOR' | 'SUPPORT';

export interface ITeamMember {
  userId: string; // Auth ID
  role: CompanyRole;
  joinedAt: Date;
}

export interface ICompanyProfile extends Document {
  entityId: mongoose.Types.ObjectId; // References the EntityIndex of type COMPANY
  domain: string; // The official domain (e.g. 'stripe.com')
  isVerified: boolean; // Has the domain been verified?
  verificationMethod?: 'DNS' | 'META' | 'MANUAL';
  verificationToken?: string; // Random string to place in DNS TXT
  verifiedAt?: Date;

  team: ITeamMember[];

  // Audit trail for RBAC
  auditLogs: {
    userId: string;
    action: string;
    timestamp: Date;
  }[];

  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>({
  userId: { type: String, required: true },
  role: { type: String, enum: ['OWNER', 'ADMIN', 'EDITOR', 'SUPPORT'], required: true },
  joinedAt: { type: Date, default: Date.now },
});

const CompanyProfileSchema = new Schema<ICompanyProfile>(
  {
    entityId: {
      type: Schema.Types.ObjectId,
      ref: 'EntityIndex',
      required: true,
      unique: true,
      index: true,
    },
    domain: { type: String, required: true, index: true, lowercase: true, trim: true },
    isVerified: { type: Boolean, default: false, index: true },
    verificationMethod: { type: String, enum: ['DNS', 'META', 'MANUAL'] },
    verificationToken: { type: String },
    verifiedAt: { type: Date },

    team: [TeamMemberSchema],

    auditLogs: [
      {
        userId: String,
        action: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const CompanyProfile: Model<ICompanyProfile> =
  mongoose.models.CompanyProfile ||
  mongoose.model<ICompanyProfile>('CompanyProfile', CompanyProfileSchema);
