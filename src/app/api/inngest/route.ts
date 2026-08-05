import { serve } from 'inngest/next';
import { inngest } from '@/lib/jobs/inngest';
import { fetchNewsSourcesJob } from '@/lib/jobs/news.job';

// Serve the Inngest API route
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [fetchNewsSourcesJob],
});
