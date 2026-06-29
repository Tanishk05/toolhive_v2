import mongoose, { Schema, Document } from 'mongoose';

export interface ITeam extends Document {
  organizationId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  avatar?: string;

  // Team specific permissions and membership
  members: {
    user: mongoose.Types.ObjectId;
    role: 'ADMIN' | 'MANAGER' | 'DEVELOPER' | 'REVIEWER' | 'PUBLISHER' | 'VIEWER' | 'GUEST';
  }[];

  projects: mongoose.Types.ObjectId[];

  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    avatar: String,

    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        role: {
          type: String,
          enum: ['ADMIN', 'MANAGER', 'DEVELOPER', 'REVIEWER', 'PUBLISHER', 'VIEWER', 'GUEST'],
          default: 'VIEWER',
        },
      },
    ],

    projects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
  },
  {
    timestamps: true,
  }
);

TeamSchema.index({ name: 'text', description: 'text' });
TeamSchema.index({ organizationId: 1, slug: 1 }, { unique: true });

export const Team = mongoose.models.Team || mongoose.model<ITeam>('Team', TeamSchema);
