import { IPipelineStage } from './Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';
import { ToolRepository } from '@/repositories';
import { ContentFingerprint } from '../fingerprint';

export class DeduplicationStage implements IPipelineStage {
  name = 'DeduplicationStage';
  private toolRepo = new ToolRepository();

  async execute(
    batch: PipelineRecord[],
    report: ImportReport,
    options: PipelineOptions
  ): Promise<void> {
    const fingerprints = batch
      .filter((r) => r.status === 'PENDING')
      .map((r) => r.current.fingerprint);

    // Fetch existing records in bulk to avoid N+1 queries
    const existingTools = await this.toolRepo.find({ fingerprint: { $in: fingerprints } });

    // Map existing tools by fingerprint for fast lookup
    const existingMap = new Map(existingTools.map((t) => [t.fingerprint, t]));

    for (const record of batch) {
      if (record.status !== 'PENDING') continue;

      const { fingerprint } = record.current;
      const existing = existingMap.get(fingerprint);

      if (existing) {
        // We found a match. Should we update or skip?
        // Generate content hash of the original data to see if anything actually changed
        const newHash = ContentFingerprint.generateContentHash(record.original);
        const oldHash = existing.metadata?.contentHash;

        if (newHash === oldHash) {
          // Exactly the same data, no need to update
          record.status = 'DUPLICATE';
          report.duplicateCount++;
          continue;
        } else {
          // The data has changed, we should update the existing record instead of creating a new one
          // We attach the existing ID so the StorageStage knows to Upsert/Update
          record.current._id = existing._id;
          record.current.metadata = { ...record.current.metadata, contentHash: newHash };
          // Keep the old audit logs
          record.current.auditLogs = existing.auditLogs || [];
        }
      } else {
        // Completely new record
        record.current.metadata = {
          ...record.current.metadata,
          contentHash: ContentFingerprint.generateContentHash(record.original),
        };
      }
    }
  }
}
