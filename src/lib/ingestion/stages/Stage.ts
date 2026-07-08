import { PipelineRecord, ImportReport, PipelineOptions } from '../types';

export interface IPipelineStage {
  name: string;

  /**
   * Processes a batch of records. Mutates the records in place.
   * Invalid or failed records should have their status changed to INVALID or DUPLICATE.
   */
  execute(batch: PipelineRecord[], report: ImportReport, options: PipelineOptions): Promise<void>;
}
