import { TOOLS } from './tools';
import { AGENTS } from './agents';
import { MCP } from './mcp';
import { WORKFLOWS } from './workflows';
import { STUDIO_APPS } from './studio';
import { CATEGORIES } from './categories';
import { RegistryItem } from './types';

// Combine all items into a single unified registry array
export const REGISTRY_ITEMS: RegistryItem[] = [
  ...TOOLS,
  ...AGENTS,
  ...MCP,
  ...WORKFLOWS,
  ...STUDIO_APPS,
];

// Helper functions for static registry access
export function getRegistryItemBySlug(slug: string): RegistryItem | undefined {
  return REGISTRY_ITEMS.find((item) => item.slug === slug);
}

export function getRegistryItemById(id: string): RegistryItem | undefined {
  return REGISTRY_ITEMS.find((item) => item.id === id);
}

export function getRegistryItemsByType(type: string): RegistryItem[] {
  return REGISTRY_ITEMS.filter((item) => item.type === type);
}

export function searchStaticRegistry(query: string): RegistryItem[] {
  const q = query.toLowerCase();
  return REGISTRY_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.shortDescription.toLowerCase().includes(q) ||
      item.searchKeywords.some((k) => k.toLowerCase().includes(q))
  );
}

// Initial Validation (Runs on boot/import)
const slugs = new Set<string>();
const ids = new Set<string>();

for (const item of REGISTRY_ITEMS) {
  if (slugs.has(item.slug)) {
    console.error(`[Registry Validation Error] Duplicate slug found: ${item.slug}`);
  }
  if (ids.has(item.id)) {
    console.error(`[Registry Validation Error] Duplicate ID found: ${item.id}`);
  }
  slugs.add(item.slug);
  ids.add(item.id);

  if (!CATEGORIES.some((c) => c.id === item.categoryId)) {
    console.error(
      `[Registry Validation Error] Invalid category ID "${item.categoryId}" on item "${item.slug}"`
    );
  }
}
