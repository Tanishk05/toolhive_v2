import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRegistryOverride extends Document {
  slug: string;
  visibility?: 'PUBLIC' | 'HIDDEN';
  isFeatured?: boolean;
  order?: number;
  createdAt: Date;
  updatedAt: Date;
}

const RegistryOverrideSchema = new Schema<IRegistryOverride>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    visibility: { type: String, enum: ['PUBLIC', 'HIDDEN'] },
    isFeatured: { type: Boolean },
    order: { type: Number },
  },
  { timestamps: true }
);

export const RegistryOverride: Model<IRegistryOverride> =
  mongoose.models.RegistryOverride ||
  mongoose.model<IRegistryOverride>('RegistryOverride', RegistryOverrideSchema);
