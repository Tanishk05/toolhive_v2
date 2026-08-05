import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProjectVersion extends Document {
  userId: string;
  projectId?: string; // Optional if saving a draft before it becomes a formal project
  title: string;
  version: string;
  state: Record<string, any>; // The complete StackState
  nodes: any[]; // The ArchitectureNode[]
  metrics: Record<string, number>;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectVersionSchema = new Schema<IProjectVersion>(
  {
    userId: { type: String, required: true, index: true },
    projectId: { type: String, index: true },
    title: { type: String, required: true, default: 'Draft Architecture' },
    version: { type: String, required: true, default: 'V1.0' },
    state: { type: Schema.Types.Mixed, required: true },
    nodes: [{ type: Schema.Types.Mixed }],
    metrics: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const ProjectVersion: Model<IProjectVersion> =
  mongoose.models.ProjectVersion ||
  mongoose.model<IProjectVersion>('ProjectVersion', ProjectVersionSchema);
