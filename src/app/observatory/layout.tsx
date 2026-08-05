import type { Metadata } from 'next';
import './observatory.css';

export const metadata: Metadata = {
  title: 'AI Observatory | ToolHive',
  description:
    'Real-time intelligence across AI companies, models, research, security, GitHub, the MCP ecosystem, and enterprise software. The homepage for AI professionals.',
  keywords: [
    'AI observatory',
    'AI intelligence',
    'AI news',
    'trending AI models',
    'AI security advisories',
    'AI research papers',
    'MCP servers',
    'GitHub trending AI',
    'AI companies',
    'HuggingFace trending',
  ],
  openGraph: {
    title: 'AI Observatory | ToolHive',
    description:
      'Real-time intelligence across AI companies, models, research, security, GitHub, the MCP ecosystem, and enterprise software.',
    type: 'website',
  },
};

export default function ObservatoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
