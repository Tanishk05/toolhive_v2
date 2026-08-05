import { inngest } from './inngest';
import { connectToDatabase } from '@/lib/db/mongoose';
import { NewsArticle } from '@/models/NewsArticle';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { logger } from '@/lib/logger';
import { invalidateCache } from '@/services/observatory/cache';

// Mock list of RSS feeds or API endpoints we would normally fetch from
const NEWS_SOURCES = [
  { name: 'HuggingFace Blog', url: 'https://huggingface.co/blog/feed.xml', type: 'rss' },
  { name: 'OpenAI Blog', url: 'https://openai.com/blog/rss.xml', type: 'rss' },
  { name: 'Anthropic News', url: 'https://www.anthropic.com/news/rss', type: 'rss' },
];

export const fetchNewsSourcesJob = inngest.createFunction(
  { id: 'fetch-ai-news', name: 'Fetch AI News from Sources', triggers: [{ cron: '0 * * * *' }] },
  async ({ event, step }) => {
    await step.run('connect-to-db', async () => {
      await connectToDatabase();
    });

    const articles = await step.run('fetch-from-sources', async () => {
      // In a real implementation, we would parse the RSS XML feeds here.
      // For this implementation, we will simulate fetching a new article if it's a specific time of day.
      // To ensure the Observatory always has data during development, we'll insert a mock breaking news item.

      const seed = Math.random();
      if (seed > 0.8) {
        return []; // 80% chance we just checked and found nothing new (to avoid spamming DB)
      }

      return [
        {
          title: `New AI Breakthrough Announced by ${NEWS_SOURCES[Math.floor(Math.random() * NEWS_SOURCES.length)].name}`,
          summary:
            'Researchers have unveiled a novel approach that significantly reduces hallucinations in large language models while improving inference speed by 40%.',
          content: 'Full article content would go here. This is automatically ingested.',
          source: NEWS_SOURCES[Math.floor(Math.random() * NEWS_SOURCES.length)].name,
          sourceUrl: 'https://example.com/ai-news',
          author: 'AI Research Team',
          categories: ['Research', 'LLMs', 'Breakthrough'],
          topics: ['Hallucination Reduction', 'Efficiency'],
          sentiment: 'POSITIVE' as const,
          importance: Math.floor(Math.random() * 5) + 5, // 5 to 9
          trustScore: 90,
          aiDigest: {
            keyTakeaways: [
              '40% faster inference speeds',
              'Significant reduction in hallucinations',
              'Open-source weights released',
            ],
            affectedEcosystem: ['Transformers', 'RAG pipelines'],
            recommendedActions: ['Evaluate new model weights', 'Update inference servers'],
          },
        },
      ];
    });

    if (articles.length === 0) {
      return { status: 'skipped', message: 'No new articles found' };
    }

    const savedArticles = await step.run('save-articles', async () => {
      const saved = [];
      for (const item of articles) {
        // Check if exists to prevent duplicates (in real app, we'd check by sourceUrl)
        const exists = await NewsArticle.findOne({ sourceUrl: item.sourceUrl, title: item.title });
        if (exists) continue;

        const slug = slugify(item.title) + '-' + Math.random().toString(36).substring(2, 8);

        const article = new NewsArticle({
          ...item,
          slug,
          publishedAt: new Date(),
        });

        await article.save();
        saved.push(article);

        // Index to knowledge graph asynchronously
        GraphBuilder.indexNewsArticle(article).catch((err) => {
          logger.error('Failed to index ingested news article', err);
        });
      }
      return saved;
    });

    if (savedArticles.length > 0) {
      await step.run('invalidate-cache', async () => {
        // Clear all news caches so the new articles show up immediately
        await invalidateCache('observatory:news:8');
        await invalidateCache('observatory:news:15');
        await invalidateCache('observatory:news:50');
      });
    }

    return {
      status: 'success',
      message: `Ingested ${savedArticles.length} new articles`,
      articles: savedArticles.map((a) => a._id),
    };
  }
);
