import mongoose, { Schema, Document } from 'mongoose';

export type ArtifactType = 'docker' | 'npm' | 'pip' | 'binary' | 'homebrew' | 'cargo' | 'uv';

export interface IArtifact extends Document {
  releaseId: mongoose.Types.ObjectId; // References MCPRelease (or potentially AgentRelease in future)
  type: ArtifactType;

  version: string;
  url: string; // Registry URL, Docker Hub URI, or S3 link

  checksum?: string; // e.g. SHA-256
  signature?: string; // PGP or sigstore signature for Trust Chain

  installCommandTemplate: string; // e.g., 'docker pull {{url}}', 'npm i {{url}}'

  verifiedPublisher: boolean; // Trust Chain verification flag

  createdAt: Date;
  updatedAt: Date;
}

const ArtifactSchema = new Schema<IArtifact>(
  {
    releaseId: { type: Schema.Types.ObjectId, ref: 'MCPRelease', required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: ['docker', 'npm', 'pip', 'binary', 'homebrew', 'cargo', 'uv'],
    },

    version: { type: String, required: true },
    url: { type: String, required: true },

    checksum: String,
    signature: String,

    installCommandTemplate: { type: String, required: true },

    verifiedPublisher: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

ArtifactSchema.index({ releaseId: 1, type: 1 }, { unique: true });

export const Artifact =
  mongoose.models.Artifact || mongoose.model<IArtifact>('Artifact', ArtifactSchema);
