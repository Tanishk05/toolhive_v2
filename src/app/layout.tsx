import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from '@/providers';
import Script from 'next/script';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://toolhive.com'),
  title: {
    template: '%s | ToolHive',
    default: 'ToolHive - Enterprise AI Tools Platform',
  },
  description:
    'The premier platform for discovering, comparing, and managing AI tools. Build your AI stack, organize collections, and discover automated workflows.',
  keywords: [
    'AI tools',
    'artificial intelligence',
    'productivity',
    'workflows',
    'AI directory',
    'SaaS',
    'automation',
  ],
  authors: [{ name: 'ToolHive Team' }],
  creator: 'ToolHive',
  publisher: 'ToolHive',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'ToolHive - Enterprise AI Tools Platform',
    description: 'Discover, compare, and organize the best AI tools for your workflow.',
    url: 'https://toolhive.com',
    siteName: 'ToolHive',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ToolHive - The AI Productivity Operating System',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ToolHive - Enterprise AI Tools Platform',
    description: 'Discover, compare, and organize the best AI tools for your workflow.',
    images: ['/og-image.png'],
    creator: '@toolhive',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ToolHive',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

import { Cursor } from '@/components/shared/Cursor';
import { FloatingDock } from '@/components/shared/FloatingDock';
import { CommandPalette } from '@/components/shared/command-palette';
import { StructuredData } from '@/components/seo/StructuredData';
import { GoogleAnalytics } from '@next/third-parties/google';
import { GlobalLayoutWrapper } from '@/components/layout/GlobalLayoutWrapper';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ToolHive',
    url: 'https://toolhive.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://toolhive.com/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} min-h-screen bg-background font-sans antialiased`}>
        <StructuredData data={websiteSchema} />

        {/* Analytics Infrastructure */}
        {process.env.NEXT_PUBLIC_GA_ID && process.env.NEXT_PUBLIC_GA_ID !== 'G-XXXXXXXXXX' && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}

        {process.env.NEXT_PUBLIC_CLARITY_ID && (
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "${process.env.NEXT_PUBLIC_CLARITY_ID}");
            `}
          </Script>
        )}

        <Providers>
          <Cursor />
          <FloatingDock />
          <CommandPalette />
          <GlobalLayoutWrapper>{children}</GlobalLayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
