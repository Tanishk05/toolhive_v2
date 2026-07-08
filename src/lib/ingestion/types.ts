export interface ImportReport {
  totalProcessed: number;
  importedCount: number;
  updatedRecords?: number;
  skippedCount: number;
  duplicateCount: number;
  validationErrors: Array<{ item: any; error: any }>;
  warnings: Array<string>;
  missingAssets: Array<string>;
  startTime: Date;
  endTime?: Date;
}

export interface PipelineOptions {
  jobId?: string; // Links to the ImportJob document in MongoDB
  providerName: string;
  providerVersion?: string;
  source: string;
  dataset?: string;
  batchSize?: number;
  dryRun?: boolean;
  haltOnError?: boolean;
  adminUserId: string; // The user ID that will be attributed as 'createdBy'
}

export type PipelineRecord = {
  original: any;
  current: any;
  status: 'PENDING' | 'VALID' | 'INVALID' | 'DUPLICATE' | 'IMPORTED';
  errors: any[];
  warnings: string[];
};
