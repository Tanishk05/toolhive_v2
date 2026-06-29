import { connectToDatabase } from '@/lib/db/mongoose';
import { NewsArticle } from '@/models/NewsArticle';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const category = searchParams.get('category');

    const query: any = { status: 'PUBLISHED' };
    if (category) query.categories = category;

    const articles = await NewsArticle.find(query).sort({ publishedAt: -1 }).limit(limit);

    return successResponse(articles);
  } catch (error) {
    return errorResponse('Failed to fetch news', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.title) + '-' + Math.random().toString(36).substring(2, 8);

    const article = new NewsArticle({
      title: body.title,
      slug,
      summary: body.summary,
      content: body.content,
      source: body.source,
      sourceUrl: body.sourceUrl,
      author: body.author,
      publishedAt: body.publishedAt || new Date(),
      categories: body.categories || [],
      topics: body.topics || [],
      sentiment: body.sentiment || 'NEUTRAL',
      importance: body.importance || 5,
      trustScore: body.trustScore || 50,
      relatedEntities: body.relatedEntities || [],
      citations: body.citations || [],
    });

    await article.save();

    // Index to Knowledge Graph
    GraphBuilder.indexNewsArticle(article).catch(console.error);

    return successResponse(article, 201);
  } catch (error) {
    return errorResponse('Failed to create news article', error);
  }
}
