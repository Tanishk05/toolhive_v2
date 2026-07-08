import { IPipelineStage } from './Stage';
import { PipelineRecord, ImportReport, PipelineOptions } from '../types';
import { ContentFingerprint } from '../fingerprint';
import { CompletenessScoring } from '../../intelligence/scoring';

export class NormalizationStage implements IPipelineStage {
  name = 'NormalizationStage';

  async execute(
    batch: PipelineRecord[],
    report: ImportReport,
    options: PipelineOptions
  ): Promise<void> {
    for (const record of batch) {
      if (record.status !== 'PENDING') continue;

      try {
        const { current } = record;

        // Normalize URLs
        if (current.website) {
          current.website = current.website.trim().replace(/\/$/, '');
          if (!current.website.startsWith('http')) {
            current.website = `https://${current.website}`;
          }
        }

        // Normalize Pricing
        const validPricing = ['FREE', 'FREEMIUM', 'PAID', 'ENTERPRISE', 'OPEN_SOURCE', 'CUSTOM'];
        if (!validPricing.includes(current.pricing)) {
          current.pricing = 'CUSTOM';
        }

        // Normalize Tags & Platforms (lowercase, deduplicate)
        current.tags = [...new Set(current.tags.map((t: string) => t.toLowerCase().trim()))];
        current.platforms = [
          ...new Set(current.platforms.map((p: string) => p.toLowerCase().trim())),
        ];

        // Ensure short description isn't too long
        if (current.shortDescription && current.shortDescription.length > 250) {
          current.shortDescription = current.shortDescription.substring(0, 247) + '...';
        }

        // AI Field Normalization (Defaulting if empty)
        if (!current.ai) {
          current.ai = { supportsAiAgents: false, supportsMcp: false };
        }

        // Provenance & Fingerprinting
        current.providerName = options.providerName;
        current.importVersion = options.providerVersion || '1.0';
        current.originalDataset = options.dataset;
        current.fingerprint = ContentFingerprint.generate({
          name: current.name,
          website: current.website,
        });
        current.lastSyncDate = new Date();

        // Calculate Completeness Score
        current.completenessScore = CompletenessScoring.calculate(current);
      } catch (err: any) {
        record.status = 'INVALID';
        record.errors.push(`Normalization error: ${err.message}`);
      }
    }
  }
}
