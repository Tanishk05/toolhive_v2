import dotenv from 'dotenv';
import path from 'path';
import { connectToDatabase } from '@/lib/db/mongoose';
import { JSONProvider } from '@/lib/ingestion/providers/JSONProvider';
import { Pipeline } from '@/lib/ingestion/core/Pipeline';
import { ParseStage } from '@/lib/ingestion/stages/1-ParseStage';
import { NormalizationStage } from '@/lib/ingestion/stages/2-NormalizationStage';
import { ValidationStage } from '@/lib/ingestion/stages/3-ValidationStage';
import { DeduplicationStage } from '@/lib/ingestion/stages/4-DeduplicationStage';
import { EnrichmentStage } from '@/lib/ingestion/stages/5-EnrichmentStage';
import { StorageStage } from '@/lib/ingestion/stages/6-StorageStage';

// Load .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function run() {
  console.log('Connecting to database...');
  await connectToDatabase();
  console.log('Connected.');

  // For safety, require an explicit admin user ID via env vars or script args
  const adminUserId = process.env.SYSTEM_ADMIN_ID || '000000000000000000000000';

  const pipelineOptions = {
    batchSize: 500,
    dryRun: process.argv.includes('--dry-run'),
    adminUserId,
    providerName: 'Sample JSON Importer',
    source: 'CLI',
  };

  if (pipelineOptions.dryRun) {
    console.log('⚠️ RUNNING IN DRY-RUN MODE (No database writes will occur) ⚠️');
  }

  // Define the path to the dataset.
  // In a real environment, this could point to a 50,000 line JSON array file.
  const dataPath = process.argv[2] || 'sample-tools.json';
  const provider = new JSONProvider(dataPath);

  const pipeline = new Pipeline(provider, pipelineOptions)
    .use(new ParseStage())
    .use(new NormalizationStage())
    .use(new ValidationStage())
    .use(new DeduplicationStage())
    .use(new EnrichmentStage())
    .use(new StorageStage());

  console.log('🚀 Starting Global Tool Acquisition Pipeline...');
  const report = await pipeline.run();

  console.log('\n====================================================');
  console.log('📊 IMPORT REPORT');
  console.log('====================================================');
  console.log(`Total Processed: ${report.totalProcessed}`);
  console.log(`Successfully Imported: ${report.importedCount}`);
  console.log(`Skipped/Failed: ${report.skippedCount}`);
  console.log(`Duplicates Prevented: ${report.duplicateCount}`);
  console.log(
    `Time Elapsed: ${((report.endTime?.getTime() || 0) - report.startTime.getTime()) / 1000}s`
  );

  if (report.validationErrors.length > 0) {
    console.log('\nTop 5 Validation Errors:');
    report.validationErrors.slice(0, 5).forEach((e) => console.log(e.error));
  }

  if (report.warnings.length > 0) {
    console.log('\nWarnings:');
    report.warnings.forEach((w) => console.log(w));
  }

  process.exit(0);
}

run().catch((err) => {
  console.error('Fatal Script Error:', err);
  process.exit(1);
});
