import { Metadata } from 'next';
import { getFreeToolBySlug, getRelatedTools } from '@/config/free-tools';
import { notFound } from 'next/navigation';
import { FreeToolPageClient } from '@/components/free-tools/FreeToolPageClient';
import { UuidGeneratorTool } from './UuidGeneratorTool';

const tool = getFreeToolBySlug('uuid-generator')!;

export const metadata: Metadata = {
  title: `${tool.name} — Free Online Tool`,
  description: tool.description,
  keywords: tool.keywords,
  openGraph: {
    title: `${tool.name} — Free Online Tool | ToolHive`,
    description: tool.tagline,
    url: '/free-tools/uuid-generator',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${tool.name} — ToolHive`,
    description: tool.tagline,
  },
  alternates: { canonical: '/free-tools/uuid-generator' },
};

export default function UuidGeneratorPage() {
  if (!tool) notFound();
  return (
    <FreeToolPageClient tool={tool} relatedTools={getRelatedTools(tool.slug)}>
      <UuidGeneratorTool />
    </FreeToolPageClient>
  );
}
