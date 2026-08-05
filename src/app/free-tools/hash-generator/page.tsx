import { Metadata } from 'next';
import { getFreeToolBySlug, getRelatedTools } from '@/config/free-tools';
import { notFound } from 'next/navigation';
import { FreeToolPageClient } from '@/components/free-tools/FreeToolPageClient';
import { HashGeneratorTool } from './HashGeneratorTool';

const tool = getFreeToolBySlug('hash-generator')!;

export const metadata: Metadata = {
  title: `${tool.name} — Free Online Tool`,
  description: tool.description,
  keywords: tool.keywords,
  openGraph: {
    title: `${tool.name} — Free Online Tool | ToolHive`,
    description: tool.tagline,
    url: '/free-tools/hash-generator',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${tool.name} — ToolHive`,
    description: tool.tagline,
  },
  alternates: { canonical: '/free-tools/hash-generator' },
};

export default function HashGeneratorPage() {
  if (!tool) notFound();
  return (
    <FreeToolPageClient tool={tool} relatedTools={getRelatedTools(tool.slug)}>
      <HashGeneratorTool />
    </FreeToolPageClient>
  );
}
