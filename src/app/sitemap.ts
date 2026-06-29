import { MetadataRoute } from 'next';
import { ToolRepository, CollectionRepository, WorkflowRepository } from '@/repositories';
import { connectToDatabase } from '@/lib/db/mongoose';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://toolhive.com';

  await connectToDatabase();

  const toolRepo = new ToolRepository();
  const collectionRepo = new CollectionRepository();
  const workflowRepo = new WorkflowRepository();

  const [tools, collections, workflows] = await Promise.all([
    toolRepo.find({ status: 'PUBLISHED', isDeleted: false }, { select: 'slug updatedAt' }),
    collectionRepo.find({ visibility: 'PUBLIC', isDeleted: false }, { select: 'slug updatedAt' }),
    workflowRepo.find({ isDeleted: false }, { select: 'slug updatedAt' }),
  ]);

  const toolUrls = tools.map((tool: any) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: tool.updatedAt || new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const collectionUrls = collections.map((col: any) => ({
    url: `${baseUrl}/collections/${col.slug}`,
    lastModified: col.updatedAt || new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const workflowUrls = workflows.map((wf: any) => ({
    url: `${baseUrl}/workflows/${wf.slug}`,
    lastModified: wf.updatedAt || new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  const staticRoutes = ['', '/discover', '/tools', '/collections', '/workflows', '/pricing'].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: route === '' ? 1.0 : 0.9,
    })
  );

  return [...staticRoutes, ...toolUrls, ...collectionUrls, ...workflowUrls];
}
