import mongoose, { Schema, Document } from 'mongoose';

export interface ISecretVault extends Document {
  organizationId: mongoose.Types.ObjectId;
  projectId?: mongoose.Types.ObjectId;

  name: string; // e.g., 'OPENAI_API_KEY'
  description?: string;

  encryptedValue: string; // The secret encrypted at rest
  type: 'API_KEY' | 'OAUTH' | 'JWT' | 'SSH_KEY' | 'CERTIFICATE' | 'ENV_VAR' | 'WEBHOOK_SECRET';

  status: 'ACTIVE' | 'ROTATED' | 'REVOKED' | 'EXPIRED';

  rotationPolicy?: {
    frequencyDays: number;
    lastRotatedAt: Date;
    nextRotationAt: Date;
  };

  // Scoped permissions: Which roles can use/view this secret
  accessPolicies: {
    allowedRoles: string[];
    allowedEnvironments: ('DEVELOPMENT' | 'STAGING' | 'PRODUCTION')[];
  };

  createdBy: mongoose.Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const SecretVaultSchema = new Schema<ISecretVault>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },

    name: { type: String, required: true },
    description: String,

    encryptedValue: { type: String, required: true },
    type: {
      type: String,
      enum: ['API_KEY', 'OAUTH', 'JWT', 'SSH_KEY', 'CERTIFICATE', 'ENV_VAR', 'WEBHOOK_SECRET'],
      required: true,
    },

    status: { type: String, enum: ['ACTIVE', 'ROTATED', 'REVOKED', 'EXPIRED'], default: 'ACTIVE' },

    rotationPolicy: {
      frequencyDays: Number,
      lastRotatedAt: Date,
      nextRotationAt: Date,
    },

    accessPolicies: {
      allowedRoles: [{ type: String }],
      allowedEnvironments: [{ type: String, enum: ['DEVELOPMENT', 'STAGING', 'PRODUCTION'] }],
    },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

SecretVaultSchema.index({ organizationId: 1, name: 1 }, { unique: true });

export const SecretVault =
  mongoose.models.SecretVault || mongoose.model<ISecretVault>('SecretVault', SecretVaultSchema);
