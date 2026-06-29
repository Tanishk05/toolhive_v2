import mongoose, { Schema, Document } from 'mongoose';

export interface ISecurityAdvisory extends Document {
  cveId?: string;
  title: string;
  slug: string;
  description: string;

  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  // Which ecosystem entities are impacted
  affectedEntities: {
    entityId: mongoose.Types.ObjectId;
    type: string; // 'AGENT', 'MCP_SERVER', 'MODEL', etc.
    name: string;
  }[];

  patchUrl?: string;
  referenceUrls: string[];

  publishedAt: Date;

  status: 'ACTIVE' | 'PATCHED' | 'DISMISSED';

  createdAt: Date;
  updatedAt: Date;
}

const SecurityAdvisorySchema = new Schema<ISecurityAdvisory>(
  {
    cveId: { type: String, unique: true, sparse: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },

    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
      index: true,
    },

    affectedEntities: [
      {
        entityId: { type: Schema.Types.ObjectId },
        type: { type: String },
        name: { type: String },
      },
    ],

    patchUrl: String,
    referenceUrls: [{ type: String }],

    publishedAt: { type: Date, required: true, index: true },

    status: { type: String, enum: ['ACTIVE', 'PATCHED', 'DISMISSED'], default: 'ACTIVE' },
  },
  {
    timestamps: true,
  }
);

SecurityAdvisorySchema.index({ title: 'text', description: 'text' });

export const SecurityAdvisory =
  mongoose.models.SecurityAdvisory ||
  mongoose.model<ISecurityAdvisory>('SecurityAdvisory', SecurityAdvisorySchema);
