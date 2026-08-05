import { Metadata } from 'next';
import { getFreeToolBySlug, getRelatedTools } from '@/config/free-tools';
import { notFound } from 'next/navigation';
import { FreeToolPageClient } from '@/components/free-tools/FreeToolPageClient';
import { JsonFormatterTool } from './JsonFormatterTool';

const tool = getFreeToolBySlug('json-formatter')!;

export const metadata: Metadata = {
  title: `${tool.name} — Free Online Tool`,
  description: tool.description,
  keywords: tool.keywords,
  openGraph: {
    title: `${tool.name} — Free Online Tool | ToolHive`,
    description: tool.tagline,
    url: '/free-tools/json-formatter',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${tool.name} — ToolHive`,
    description: tool.tagline,
  },
  alternates: { canonical: '/free-tools/json-formatter' },
};

export default function JsonFormatterPage() {
  if (!tool) notFound();
  return (
    <FreeToolPageClient tool={tool} relatedTools={getRelatedTools(tool.slug)}>
      <JsonFormatterTool />
    </FreeToolPageClient>
  );
}
