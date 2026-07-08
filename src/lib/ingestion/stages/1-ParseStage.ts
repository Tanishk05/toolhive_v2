import { IPipelineStage } from './Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';

export class ParseStage implements IPipelineStage {
  name = 'ParseStage';

  async execute(
    batch: PipelineRecord[],
    report: ImportReport,
    options: PipelineOptions
  ): Promise<void> {
    for (const record of batch) {
      if (record.status !== 'PENDING') continue;

      try {
        // Map any messy fields from various sources to our baseline schema
        const original = record.original;

        record.current = {
          name: original.name || original.title || '',
          slug: original.slug || '',
          description: original.description || original.desc || '',
          shortDescription: original.shortDescription || original.tagline || original.summary || '',
          website: original.website || original.url || original.link || '',
          logo: original.logo || original.icon || original.image || '',
          pricing: (original.pricing || 'FREE').toUpperCase(),
          tags: Array.isArray(original.tags) ? original.tags : [],
          features: Array.isArray(original.features) ? original.features : [],
          platforms: Array.isArray(original.platforms) ? original.platforms : [],
          createdBy: options.adminUserId,
          status: 'PUBLISHED', // Imported tools default to published unless configured otherwise
          visibility: 'PUBLIC',
        };
      } catch (err: any) {
        record.status = 'INVALID';
        record.errors.push(`Parse error: ${err.message}`);
      }
    }
  }
}
