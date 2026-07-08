import { IDataProvider } from '../providers/Provider';
import { IPipelineStage } from '../stages/Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';
import { StructuredLogger } from '../../observability/logger';
import { EventBus } from '../../events/EventBus';
import { ImportJobRepository } from '@/repositories';

export class Pipeline {
  private stages: IPipelineStage[] = [];
  private logger: StructuredLogger;
  private jobRepo = new ImportJobRepository();

  constructor(
    private readonly provider: IDataProvider,
    private readonly options: PipelineOptions
  ) {
    this.logger = new StructuredLogger('ETL_Pipeline', options.jobId);
  }

  use(stage: IPipelineStage): Pipeline {
    this.stages.push(stage);
    return this;
  }

  async run(): Promise<ImportReport> {
    const report: ImportReport = {
      totalProcessed: 0,
      importedCount: 0,
      skippedCount: 0,
      duplicateCount: 0,
      validationErrors: [],
      warnings: [],
      missingAssets: [],
      startTime: new Date(),
    };

    let activeJobId = this.options.jobId;

    try {
      this.logger.info(`Starting ingestion from provider: ${this.options.providerName}`);
      EventBus.publish('import.started', {
        provider: this.options.providerName,
        jobId: activeJobId,
      });

      if (activeJobId && !this.options.dryRun) {
        await this.jobRepo.updateById(activeJobId, { status: 'RUNNING', stage: 'FETCHING' });
      }

      const rawData = await this.provider.fetch();

      const records: PipelineRecord[] = rawData.map((item) => ({
        original: item,
        current: null,
        status: 'PENDING',
        errors: [],
        warnings: [],
      }));

      report.totalProcessed = records.length;
      const batchSize = this.options.batchSize || 100;
      const totalBatches = Math.ceil(records.length / batchSize);

      for (let i = 0; i < records.length; i += batchSize) {
        const batchNumber = Math.floor(i / batchSize) + 1;
        const batch = records.slice(i, i + batchSize);

        this.logger.info(`Processing batch ${batchNumber}/${totalBatches}`);

        const batchStartTime = Date.now();

        for (const stage of this.stages) {
          const stageStartTime = Date.now();
          if (activeJobId && !this.options.dryRun) {
            await this.jobRepo.updateById(activeJobId, { stage: stage.name });
          }

          await stage.execute(batch, report, this.options);

          this.logger.debug(`Stage ${stage.name} completed in ${Date.now() - stageStartTime}ms`);

          if (this.options.haltOnError && batch.some((r) => r.status === 'INVALID')) {
            throw new Error(`Pipeline halted at stage ${stage.name} due to invalid records.`);
          }
        }

        // Tally up failures for the report
        let batchSkipped = 0;
        let batchImported = 0;

        batch.forEach((r) => {
          if (r.status === 'INVALID') {
            batchSkipped++;
            report.skippedCount++;
            report.validationErrors.push({ item: r.original, error: r.errors });
            EventBus.publish('validation.failed', { item: r.original, errors: r.errors });
          } else if (r.status === 'DUPLICATE') {
            batchSkipped++;
            report.skippedCount++;
            // Duplicate count is tracked in Deduplication stage
          } else if (r.status === 'IMPORTED') {
            batchImported++;
          }
        });

        // Update Job Progress
        if (activeJobId && !this.options.dryRun) {
          const progress = Math.round(((i + batch.length) / records.length) * 100);
          await this.jobRepo.updateById(activeJobId, {
            progress,
            processedRecords: i + batch.length,
            successfulRecords: report.importedCount,
            skippedRecords: report.skippedCount,
            failedRecords: report.validationErrors.length,
          });
        }

        this.logger.debug(`Batch ${batchNumber} completed in ${Date.now() - batchStartTime}ms`);
      }

      this.logger.info('Pipeline execution completed successfully.');
      if (activeJobId && !this.options.dryRun) {
        await this.jobRepo.updateById(activeJobId, {
          status: 'COMPLETED',
          stage: 'DONE',
          progress: 100,
          completedAt: new Date(),
        });
      }
      EventBus.publish('import.completed', { report, jobId: activeJobId });
    } catch (err: any) {
      this.logger.error('Pipeline Execution Failed', err);
      report.warnings.push(`Fatal Error: ${err.message}`);

      if (activeJobId && !this.options.dryRun) {
        await this.jobRepo.updateById(activeJobId, {
          status: 'FAILED',
          stage: 'HALTED',
          $push: { errorLogs: err.message },
        });
      }
      EventBus.publish('import.failed', { error: err.message, jobId: activeJobId });
    } finally {
      report.endTime = new Date();
    }

    return report;
  }
}
