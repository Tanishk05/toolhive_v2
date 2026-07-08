import { IPipelineStage } from './Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';

export class EnrichmentStage implements IPipelineStage {
  name = 'EnrichmentStage';

  async execute(
    batch: PipelineRecord[],
    report: ImportReport,
    options: PipelineOptions
  ): Promise<void> {
    for (const record of batch) {
      if (record.status !== 'PENDING') continue;

      try {
        const { current } = record;

        // SEO Enrichment
        if (!current.seo) current.seo = {};

        if (!current.seo.title) {
          current.seo.title = `${current.name} - ${current.shortDescription}`.substring(0, 70);
        }

        if (!current.seo.description) {
          current.seo.description = current.shortDescription.substring(0, 160);
        }

        // Image Enrichment (Fallback if empty)
        if (!current.logo && current.website) {
          const domain = new URL(current.website).hostname;
          current.logo = `https://logo.clearbit.com/${domain}`;
        }

        // Future Search Metadata Preparation
        // (Could generate aggregated tokens here for vectorization later)
      } catch (err: any) {
        record.status = 'INVALID';
        record.errors.push(`Enrichment error: ${err.message}`);
      }
    }
  }
}
