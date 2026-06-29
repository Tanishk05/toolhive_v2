import mongoose, { Schema, Document } from 'mongoose';

export interface IApprovalWorkflow extends Document {
  organizationId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;

  targetReleaseId: mongoose.Types.ObjectId;
  targetType: 'AGENT' | 'MCP_SERVER' | 'PROMPT' | 'WORKFLOW' | 'MODEL' | 'API';

  status: 'DRAFT' | 'REVIEW' | 'SECURITY' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';

  // The users required to approve this release
  reviewers: {
    user: mongoose.Types.ObjectId;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    comment?: string;
    reviewedAt?: Date;
  }[];

  securityScanResult?: {
    passed: boolean;
    vulnerabilitiesFound: number;
    reportUrl?: string;
  };

  requestedBy: mongoose.Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const ApprovalWorkflowSchema = new Schema<IApprovalWorkflow>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },

    targetReleaseId: { type: Schema.Types.ObjectId, required: true },
    targetType: {
      type: String,
      enum: ['AGENT', 'MCP_SERVER', 'PROMPT', 'WORKFLOW', 'MODEL', 'API'],
      required: true,
    },

    status: {
      type: String,
      enum: ['DRAFT', 'REVIEW', 'SECURITY', 'APPROVED', 'REJECTED', 'PUBLISHED'],
      default: 'DRAFT',
    },

    reviewers: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
        comment: String,
        reviewedAt: Date,
      },
    ],

    securityScanResult: {
      passed: Boolean,
      vulnerabilitiesFound: Number,
      reportUrl: String,
    },

    requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

ApprovalWorkflowSchema.index({ targetReleaseId: 1 }, { unique: true });

export const ApprovalWorkflow =
  mongoose.models.ApprovalWorkflow ||
  mongoose.model<IApprovalWorkflow>('ApprovalWorkflow', ApprovalWorkflowSchema);
