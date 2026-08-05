import { MetadataRoute } from 'next';
import { CollectionRepository } from '@/repositories';
import { connectToDatabase } from '@/lib/db/mongoose';
import { getAllFreeToolSlugs } from '@/config/free-tools';
import { getEcosystemItems } from '@/lib/registry-client';

const SITEMAP_LIMIT = 50000;

export async function generateSitemaps() {
  await connectToDatabase();
  const collectionRepo = new CollectionRepository();
  const totalCollections = await collectionRepo.count({ visibility: 'PUBLIC', isDeleted: false });
  const totalTools = (await getEcosystemItems({ type: 'TOOL' })).length;
  const totalWorkflows = (await getEcosystemItems({ type: 'WORKFLOW' })).length;

  const maxTotal = Math.max(totalCollections, totalTools, totalWorkflows, 1);
  const chunks = Math.ceil(maxTotal / SITEMAP_LIMIT);

  return Array.from({ length: chunks }, (_, i) => ({ id: i }));
}

export default async function sitemap({ id }: { id: number }): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://toolhive.com';

  await connectToDatabase();

  const collectionRepo = new CollectionRepository();
  const skip = id * SITEMAP_LIMIT;

  const [tools, collections, workflows] = await Promise.all([
    getEcosystemItems({ type: 'TOOL' }).then((items) => items.slice(skip, skip + SITEMAP_LIMIT)),
    collectionRepo
      .findPaginated(
        { visibility: 'PUBLIC', isDeleted: false },
        id + 1, // page is 1-indexed
        SITEMAP_LIMIT,
        { updatedAt: -1 },
        { select: 'slug updatedAt' }
      )
      .then((res) => res.data),
    getEcosystemItems({ type: 'WORKFLOW' }).then((items) =>
      items.slice(skip, skip + SITEMAP_LIMIT)
    ),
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

  // Free utility tool pages
  const freeToolSlugs = getAllFreeToolSlugs();
  const freeToolUrls =
    id === 0
      ? freeToolSlugs.map((slug) => ({
          url: `${baseUrl}/free-tools/${slug}`,
          lastModified: new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.8,
        }))
      : [];

  const staticRoutes =
    id === 0
      ? ['', '/discover', '/tools', '/collections', '/workflows', '/pricing', '/free-tools'].map(
          (route) => ({
            url: `${baseUrl}${route}`,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: route === '' ? 1.0 : 0.9,
          })
        )
      : [];

  return [...staticRoutes, ...toolUrls, ...collectionUrls, ...workflowUrls, ...freeToolUrls];
}
