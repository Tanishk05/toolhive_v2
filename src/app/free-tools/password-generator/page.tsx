import { Metadata } from 'next';
import { getFreeToolBySlug, getRelatedTools } from '@/config/free-tools';
import { notFound } from 'next/navigation';
import { FreeToolPageClient } from '@/components/free-tools/FreeToolPageClient';
import { PasswordGeneratorTool } from './PasswordGeneratorTool';

const tool = getFreeToolBySlug('password-generator')!;

export const metadata: Metadata = {
  title: `${tool.name} — Free Online Tool`,
  description: tool.description,
  keywords: tool.keywords,
  openGraph: {
    title: `${tool.name} — Free Online Tool | ToolHive`,
    description: tool.tagline,
    url: '/free-tools/password-generator',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${tool.name} — ToolHive`,
    description: tool.tagline,
  },
  alternates: { canonical: '/free-tools/password-generator' },
};

export default function PasswordGeneratorPage() {
  if (!tool) notFound();
  const relatedTools = getRelatedTools(tool.slug);

  return (
    <FreeToolPageClient tool={tool} relatedTools={relatedTools}>
      <PasswordGeneratorTool />
    </FreeToolPageClient>
  );
}
