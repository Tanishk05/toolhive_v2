import mongoose, { Schema, Document, Model } from 'mongoose';

export type ChangelogType = 'RELEASE' | 'SECURITY' | 'DEPRECATION' | 'FEATURE' | 'BUGFIX';

export interface IChangelog extends Document {
  toolId: mongoose.Types.ObjectId; // References the EntityIndex (Type: TOOL)
  companyId: mongoose.Types.ObjectId; // References EntityIndex (Type: COMPANY)
  authorId: string; // User ID of the verified team member who published this

  version?: string; // e.g. "v2.0.1"
  type: ChangelogType;
  title: string;
  content: string; // Markdown supported

  isPublished: boolean;
  publishedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const ChangelogSchema = new Schema<IChangelog>(
  {
    toolId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', required: true, index: true },
    companyId: { type: Schema.Types.ObjectId, ref: 'EntityIndex', required: true, index: true },
    authorId: { type: String, required: true },

    version: { type: String, trim: true },
    type: {
      type: String,
      enum: ['RELEASE', 'SECURITY', 'DEPRECATION', 'FEATURE', 'BUGFIX'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 10000 },

    isPublished: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Optimize querying changelogs for a specific tool sorted by date
ChangelogSchema.index({ toolId: 1, publishedAt: -1 });

export const Changelog: Model<IChangelog> =
  mongoose.models.Changelog || mongoose.model<IChangelog>('Changelog', ChangelogSchema);
