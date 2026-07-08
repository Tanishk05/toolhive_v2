import { IPipelineStage } from './Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';
import { ToolRepository } from '@/repositories';
import { withTransaction } from '@/lib/db/transaction';

export class StorageStage implements IPipelineStage {
  name = 'StorageStage';
  private toolRepo = new ToolRepository();

  async execute(
    batch: PipelineRecord[],
    report: ImportReport,
    options: PipelineOptions
  ): Promise<void> {
    const validRecords = batch.filter((r) => r.status === 'PENDING');
    if (validRecords.length === 0) return;

    if (options.dryRun) {
      validRecords.forEach((r) => {
        r.status = 'IMPORTED';
        if (r.current._id) {
          report.updatedRecords = (report.updatedRecords || 0) + 1;
        } else {
          report.importedCount++;
        }
      });
      return;
    }

    try {
      await withTransaction(async (session) => {
        const newDocuments: any[] = [];
        const updatePromises: Promise<any>[] = [];

        for (const record of validRecords) {
          const doc = record.current;

          if (doc._id) {
            // It's an update. We need to save the previous state for rollback.
            const previousTool = await this.toolRepo.findById(doc._id.toString(), { session });

            if (previousTool) {
              doc.auditLogs.push({
                action: 'IMPORT_UPDATE',
                userId: options.adminUserId,
                date: new Date(),
                notes: `Updated by Job ${options.jobId || 'Manual'}`,
                previousState: previousTool.toObject(),
              });

              updatePromises.push(
                this.toolRepo.updateById(doc._id.toString(), doc, { session, new: true })
              );
              report.updatedRecords = (report.updatedRecords || 0) + 1;
            }
          } else {
            // It's a brand new insert
            doc.auditLogs = [
              {
                action: 'IMPORT_CREATE',
                userId: options.adminUserId,
                date: new Date(),
                notes: `Created by Job ${options.jobId || 'Manual'}`,
              },
            ];
            newDocuments.push(doc);
            report.importedCount++;
          }
        }

        // Execute bulk inserts and parallel updates
        if (newDocuments.length > 0) {
          await this.toolRepo.insertMany(newDocuments, { session });
        }

        if (updatePromises.length > 0) {
          await Promise.all(updatePromises);
        }

        validRecords.forEach((r) => {
          r.status = 'IMPORTED';
        });
      });
    } catch (err: any) {
      // If batch insert fails, we mark all as invalid
      validRecords.forEach((r) => {
        r.status = 'INVALID';
        r.errors.push(`Storage transaction failed: ${err.message}`);
      });
      console.error('[StorageStage] Transaction failed:', err);
    }
  }
}
