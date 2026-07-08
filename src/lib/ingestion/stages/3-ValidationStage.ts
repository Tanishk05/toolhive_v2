import { IPipelineStage } from './Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';
import { createToolSchema } from '@/schemas';

export class ValidationStage implements IPipelineStage {
  name = 'ValidationStage';

  async execute(
    batch: PipelineRecord[],
    report: ImportReport,
    options: PipelineOptions
  ): Promise<void> {
    for (const record of batch) {
      if (record.status !== 'PENDING') continue;

      try {
        // Use Zod to deeply validate the normalized object
        const validated = createToolSchema.parse(record.current);
        record.current = validated; // Re-assign parsed data (keeps Zod defaults)
      } catch (err: any) {
        record.status = 'INVALID';
        // Zod errors are often complex, extract human readable strings
        if (err.errors) {
          err.errors.forEach((e: any) => record.errors.push(`${e.path.join('.')}: ${e.message}`));
        } else {
          record.errors.push(`Validation error: ${err.message}`);
        }
      }
    }
  }
}
