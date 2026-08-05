'use client';

import * as React from 'react';
import { useSession } from 'next-auth/react';
import { FreeToolLayout } from './FreeToolLayout';
import { StructuredData } from '@/components/seo/StructuredData';
import type { FreeToolDefinition } from '@/config/free-tools';

interface FreeToolPageClientProps {
  tool: FreeToolDefinition;
  relatedTools: FreeToolDefinition[];
  children: React.ReactNode;
}

/**
 * Client wrapper that manages favorites and collections state for tool pages.
 * Fetches user-specific data (favorites, collections) on mount.
 */
export function FreeToolPageClient({ tool, relatedTools, children }: FreeToolPageClientProps) {
  const { data: session } = useSession();
  const [isFavorited, setIsFavorited] = React.useState(false);
  const [collections, setCollections] = React.useState<
    { _id: string; name: string; toolSlugs: string[] }[]
  >([]);

  const fetchUserData = React.useCallback(async () => {
    if (!session?.user) return;

    try {
      const [favRes, colRes] = await Promise.all([
        fetch('/api/free-tools/favorites'),
        fetch('/api/free-tools/collections'),
      ]);

      if (favRes.ok) {
        const favData = await favRes.json();
        setIsFavorited(favData.favorites?.includes(tool.slug) || false);
      }

      if (colRes.ok) {
        const colData = await colRes.json();
        setCollections(colData.collections || []);
      }
    } catch {
      // Silently fail — personalization is non-critical
    }
  }, [session?.user, tool.slug]);

  React.useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.description,
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <>
      <StructuredData data={jsonLd} />
      <FreeToolLayout
        tool={tool}
        isFavorited={isFavorited}
        collections={collections}
        onCollectionsChange={fetchUserData}
        relatedTools={relatedTools}
      >
        {children}
      </FreeToolLayout>
    </>
  );
}
