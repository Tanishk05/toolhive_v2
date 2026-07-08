import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IImportJob extends Document {
  name: string;
  description?: string;
  provider: string;
  providerVersion?: string;
  source: string;
  dataset?: string;
  importType: 'FULL' | 'INCREMENTAL' | 'SYNC' | 'DRY_RUN';

  status:
    | 'QUEUED'
    | 'RUNNING'
    | 'PAUSED'
    | 'CANCELLED'
    | 'COMPLETED'
    | 'FAILED'
    | 'ROLLED_BACK'
    | 'RETRIED';
  progress: number; // 0 to 100
  stage: string;

  batchSize: number;
  processedRecords: number;
  successfulRecords: number;
  failedRecords: number;
  skippedRecords: number;
  updatedRecords: number;
  archivedRecords: number;
  deletedRecords: number;

  warnings: string[];
  errorLogs: any[];

  rollbackId?: string;
  logs?: any[];
  metadata?: Record<string, any>;
  checksum?: string;

  environment: string;
  version: string;
  retryCount: number;

  parentJobId?: mongoose.Types.ObjectId;
  childJobs?: mongoose.Types.ObjectId[];

  createdBy: mongoose.Types.ObjectId;
  startedAt: Date;
  completedAt?: Date;
  durationMs?: number;
  estimatedRemainingTimeMs?: number;

  createdAt: Date;
  updatedAt: Date;
}

const ImportJobSchema = new Schema<IImportJob>(
  {
    name: { type: String, required: true, index: true },
    description: { type: String },
    provider: { type: String, required: true, index: true },
    providerVersion: { type: String },
    source: { type: String, required: true },
    dataset: { type: String },
    importType: {
      type: String,
      enum: ['FULL', 'INCREMENTAL', 'SYNC', 'DRY_RUN'],
      default: 'FULL',
    },

    status: {
      type: String,
      enum: [
        'QUEUED',
        'RUNNING',
        'PAUSED',
        'CANCELLED',
        'COMPLETED',
        'FAILED',
        'ROLLED_BACK',
        'RETRIED',
      ],
      default: 'QUEUED',
      index: true,
    },
    progress: { type: Number, default: 0 },
    stage: { type: String, default: 'INITIALIZING' },

    batchSize: { type: Number, default: 100 },
    processedRecords: { type: Number, default: 0 },
    successfulRecords: { type: Number, default: 0 },
    failedRecords: { type: Number, default: 0 },
    skippedRecords: { type: Number, default: 0 },
    updatedRecords: { type: Number, default: 0 },
    archivedRecords: { type: Number, default: 0 },
    deletedRecords: { type: Number, default: 0 },

    warnings: [{ type: String }],
    errorLogs: [{ type: Schema.Types.Mixed }],

    rollbackId: { type: String, index: true },
    logs: [{ type: Schema.Types.Mixed }],
    metadata: { type: Map, of: Schema.Types.Mixed },
    checksum: { type: String },

    environment: { type: String, default: 'production' },
    version: { type: String },
    retryCount: { type: Number, default: 0 },

    parentJobId: { type: Schema.Types.ObjectId, ref: 'ImportJob', index: true },
    childJobs: [{ type: Schema.Types.ObjectId, ref: 'ImportJob' }],

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    durationMs: { type: Number },
    estimatedRemainingTimeMs: { type: Number },
  },
  { timestamps: true }
);

// Indexes for fast administrative filtering
ImportJobSchema.index({ createdAt: -1 });
ImportJobSchema.index({ provider: 1, status: 1 });

export const ImportJob: Model<IImportJob> =
  mongoose.models.ImportJob || mongoose.model<IImportJob>('ImportJob', ImportJobSchema);
