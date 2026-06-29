import { connectToDatabase } from '@/lib/db/mongoose';
import { ResearchPaper } from '@/models/ResearchPaper';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const topic = searchParams.get('topic');

    const query: any = {};
    if (topic) query.topics = topic;

    const papers = await ResearchPaper.find(query).sort({ publishedAt: -1 }).limit(limit);

    return successResponse(papers);
  } catch (error) {
    return errorResponse('Failed to fetch research papers', error);
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const slug = slugify(body.title) + '-' + Math.random().toString(36).substring(2, 8);

    const paper = new ResearchPaper({
      title: body.title,
      slug,
      authors: body.authors || [],
      institution: body.institution,
      conference: body.conference,
      arxivId: body.arxivId,
      doi: body.doi,
      paperUrl: body.paperUrl,
      abstract: body.abstract,
      keywords: body.keywords || [],
      relatedModels: body.relatedModels || [],
      relatedDatasets: body.relatedDatasets || [],
      codeUrl: body.codeUrl,
      license: body.license,
      topics: body.topics || [],
      publishedAt: body.publishedAt || new Date(),
    });

    await paper.save();

    GraphBuilder.indexResearchPaper(paper).catch(console.error);

    return successResponse(paper, 201);
  } catch (error) {
    return errorResponse('Failed to create research paper', error);
  }
}
