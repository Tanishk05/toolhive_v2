import mongoose, { Schema, Document } from 'mongoose';

export interface IOrganization extends Document {
  name: string;
  slug: string;
  description: string;
  logo?: string;
  website?: string;

  industry?: string;
  size?: string;
  country?: string;
  timezone?: string;
  visibility: 'PRIVATE' | 'PUBLIC';
  billingPlan: 'FREE' | 'PRO' | 'ENTERPRISE';

  // Membership with Enterprise RBAC
  members: {
    user: mongoose.Types.ObjectId;
    role:
      | 'OWNER'
      | 'ADMIN'
      | 'MANAGER'
      | 'DEVELOPER'
      | 'REVIEWER'
      | 'PUBLISHER'
      | 'ANALYST'
      | 'VIEWER'
      | 'GUEST';
  }[];

  // Hierarchical Structure
  teams: mongoose.Types.ObjectId[];
  projects: mongoose.Types.ObjectId[];

  agents: mongoose.Types.ObjectId[];
  mcpServers: mongoose.Types.ObjectId[];
  prompts: mongoose.Types.ObjectId[];
  models: mongoose.Types.ObjectId[];

  // Community Metrics
  followers: mongoose.Types.ObjectId[]; // Ref to DeveloperProfiles
  isVerified: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    logo: String,
    website: String,

    industry: String,
    size: String,
    country: String,
    timezone: String,
    visibility: { type: String, enum: ['PRIVATE', 'PUBLIC'], default: 'PUBLIC' },
    billingPlan: { type: String, enum: ['FREE', 'PRO', 'ENTERPRISE'], default: 'FREE' },

    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        role: {
          type: String,
          enum: [
            'OWNER',
            'ADMIN',
            'MANAGER',
            'DEVELOPER',
            'REVIEWER',
            'PUBLISHER',
            'ANALYST',
            'VIEWER',
            'GUEST',
          ],
          default: 'VIEWER',
        },
      },
    ],

    teams: [{ type: Schema.Types.ObjectId, ref: 'Team' }],
    projects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],

    agents: [{ type: Schema.Types.ObjectId, ref: 'AgentWorkspace' }],
    mcpServers: [{ type: Schema.Types.ObjectId, ref: 'MCPWorkspace' }],
    prompts: [{ type: Schema.Types.ObjectId, ref: 'PromptWorkspace' }],
    models: [{ type: Schema.Types.ObjectId, ref: 'ModelWorkspace' }],

    followers: [{ type: Schema.Types.ObjectId, ref: 'DeveloperProfile' }],
    isVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

OrganizationSchema.index({ name: 'text', description: 'text' });

export const Organization =
  mongoose.models.Organization || mongoose.model<IOrganization>('Organization', OrganizationSchema);
