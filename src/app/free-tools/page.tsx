import { Metadata } from 'next';
import { FreeToolsDirectoryClient } from './FreeToolsDirectoryClient';

export const metadata: Metadata = {
  title: 'Free Online Tools — Developer & Productivity Utilities',
  description:
    'A growing collection of free online tools for developers, designers, and writers. Password generator, JSON formatter, QR codes, UUID generator, color palettes, and more — no login required.',
  keywords: [
    'free tools',
    'online tools',
    'developer tools',
    'password generator',
    'json formatter',
    'uuid generator',
    'qr code',
    'base64',
    'hash generator',
    'color palette',
  ],
  openGraph: {
    title: 'Free Online Tools | ToolHive',
    description:
      'A growing collection of free, fast, and beautiful online tools — no login required.',
    url: '/free-tools',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Online Tools | ToolHive',
    description:
      'A growing collection of free, fast, and beautiful online tools — no login required.',
  },
  alternates: { canonical: '/free-tools' },
};

export default function FreeToolsPage() {
  return <FreeToolsDirectoryClient />;
}
