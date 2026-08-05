import { unstable_cache } from 'next/cache';
import { REGISTRY_ITEMS, getRegistryItemBySlug, getRegistryItemsByType } from '@/registry';
import { RegistryItem, EntityType } from '@/registry/types';
import { connectToDatabase } from '@/lib/db/mongoose';
import { RegistryOverride } from '@/models/RegistryOverride';
import { Analytics } from '@/models/interactions';

export interface ResolvedRegistryItem extends RegistryItem {
  // Enhanced properties enriched by database
  views?: number;
  popularityScore?: number;
}

/**
 * Fetches all admin overrides from the database, cached for 60 seconds.
 * This completely prevents database queries per request.
 */
const getOverrides = unstable_cache(
  async () => {
    try {
      await connectToDatabase();
      const overrides = await RegistryOverride.find({}).lean();

      const map: Record<string, any> = {};
      for (const override of overrides) {
        map[override.slug] = override;
      }
      return map;
    } catch (e) {
      console.warn('Failed to fetch registry overrides:', e);
      return {};
    }
  },
  ['registry-overrides'],
  { revalidate: 60, tags: ['admin-overrides'] }
);

/**
 * Fetches basic metrics (views/popularity) for all tools, cached for 300 seconds (5 min).
 */
const getMetrics = unstable_cache(
  async () => {
    try {
      await connectToDatabase();
      // Fast aggregation for views across all entities
      const metrics = await Analytics.aggregate([
        { $match: { metric: 'VIEW' } },
        { $group: { _id: '$entityId', totalViews: { $sum: '$count' } } },
      ]);

      const map: Record<string, number> = {};
      for (const item of metrics) {
        map[item._id.toString()] = item.totalViews;
      }
      return map;
    } catch (e) {
      return {};
    }
  },
  ['registry-metrics'],
  { revalidate: 300, tags: ['registry-metrics'] }
);

/**
 * Resolves a registry item with its database overrides and metrics.
 */
function resolveItem(
  item: RegistryItem,
  overrides: Record<string, any>,
  metrics: Record<string, number>
): ResolvedRegistryItem | null {
  const override = overrides[item.slug];

  // 1. Resolve Visibility
  const visibility = override?.visibility || item.defaultVisibility;
  if (visibility === 'HIDDEN') {
    return null;
  }

  // 2. Resolve Metadata Overrides
  return {
    ...item,
    isFeatured: override?.isFeatured ?? item.isFeatured,
    order: override?.order ?? item.order,
    defaultVisibility: visibility, // Update to current resolved visibility
    views: metrics[item.id] || 0,
    popularityScore: (metrics[item.id] || 0) + (override?.isFeatured ? 1000 : 0),
  };
}

export async function getEcosystemItems(options?: {
  type?: EntityType;
  limit?: number;
}): Promise<ResolvedRegistryItem[]> {
  const overrides = await getOverrides();
  const metrics = await getMetrics();

  let items = options?.type ? getRegistryItemsByType(options.type) : REGISTRY_ITEMS;

  let resolved = items
    .map((item) => resolveItem(item, overrides, metrics))
    .filter((item): item is ResolvedRegistryItem => item !== null);

  // Sort by popularity by default
  resolved.sort((a, b) => {
    // If order is explicitly defined and differs, use it
    if (a.order !== b.order) return (a.order || 99) - (b.order || 99);
    // Otherwise fallback to popularity score
    return (b.popularityScore || 0) - (a.popularityScore || 0);
  });

  if (options?.limit) {
    resolved = resolved.slice(0, options.limit);
  }

  return resolved;
}

export async function getEcosystemItem(slug: string): Promise<ResolvedRegistryItem | null> {
  const item = getRegistryItemBySlug(slug);
  if (!item) return null;

  const overrides = await getOverrides();
  const metrics = await getMetrics();

  return resolveItem(item, overrides, metrics);
}

export async function getFeaturedItems(
  type?: EntityType,
  limit: number = 8
): Promise<ResolvedRegistryItem[]> {
  const items = await getEcosystemItems({ type });
  return items.filter((item) => item.isFeatured).slice(0, limit);
}
