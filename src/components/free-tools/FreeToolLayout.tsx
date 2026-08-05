'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FavoriteButton } from './FavoriteButton';
import { ShareButton } from './ShareButton';
import { AddToCollectionButton } from './AddToCollectionButton';
import { cn } from '@/utils';
import { useSession } from 'next-auth/react';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import type { FreeToolDefinition } from '@/config/free-tools';

const ACCENT_BG: Record<string, string> = {
  blue: 'from-blue-500/5 via-transparent to-transparent',
  emerald: 'from-emerald-500/5 via-transparent to-transparent',
  violet: 'from-violet-500/5 via-transparent to-transparent',
  rose: 'from-rose-500/5 via-transparent to-transparent',
  amber: 'from-amber-500/5 via-transparent to-transparent',
};

const ACCENT_TEXT: Record<string, string> = {
  blue: 'text-blue-500',
  emerald: 'text-emerald-500',
  violet: 'text-violet-500',
  rose: 'text-rose-500',
  amber: 'text-amber-500',
};

const ACCENT_ICON_BG: Record<string, string> = {
  blue: 'bg-blue-500/10',
  emerald: 'bg-emerald-500/10',
  violet: 'bg-violet-500/10',
  rose: 'bg-rose-500/10',
  amber: 'bg-amber-500/10',
};

interface FreeToolLayoutProps {
  tool: FreeToolDefinition;
  isFavorited?: boolean;
  collections?: { _id: string; name: string; toolSlugs: string[] }[];
  onCollectionsChange?: () => void;
  onReset?: () => void;
  relatedTools?: FreeToolDefinition[];
  children: React.ReactNode;
}

export function FreeToolLayout({
  tool,
  isFavorited = false,
  collections = [],
  onCollectionsChange,
  onReset,
  relatedTools = [],
  children,
}: FreeToolLayoutProps) {
  const { data: session } = useSession();
  const { trackOpen } = useToolAnalytics(tool.slug);
  const IconComponent = (LucideIcons as any)[tool.icon] || Sparkles;

  // Track tool open on mount
  React.useEffect(() => {
    trackOpen();
  }, [trackOpen]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero / Header */}
      <div className={cn('bg-gradient-to-b border-b border-border', ACCENT_BG[tool.accentColor])}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-8">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/free-tools" className="hover:text-foreground transition-colors">
              Free Tools
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium">{tool.name}</span>
          </nav>

          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className={cn(
                  'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0',
                  ACCENT_ICON_BG[tool.accentColor]
                )}
              >
                <IconComponent className={cn('h-7 w-7', ACCENT_TEXT[tool.accentColor])} />
              </motion.div>
              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl sm:text-3xl font-bold text-foreground"
                >
                  {tool.name}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-muted-foreground mt-1 max-w-xl"
                >
                  {tool.tagline}
                </motion.p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              {onReset && (
                <Button variant="ghost" size="icon" onClick={onReset} aria-label="Reset tool">
                  <RotateCcw className="h-5 w-5 text-muted-foreground" />
                </Button>
              )}
              <ShareButton toolSlug={tool.slug} toolName={tool.name} />
              <FavoriteButton toolSlug={tool.slug} initialFavorited={isFavorited} />
              {session?.user && (
                <AddToCollectionButton
                  toolSlug={tool.slug}
                  collections={collections}
                  onCollectionsChange={onCollectionsChange}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {children}
        </motion.div>

        {/* How It Works */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-16"
        >
          <h2 className="text-xl font-bold text-foreground mb-4">About This Tool</h2>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">{tool.description}</p>
        </motion.section>

        {/* FAQs */}
        {tool.faqs.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12"
          >
            <h2 className="text-xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {tool.faqs.map((faq, i) => (
                <details key={i} className="group rounded-xl border border-border bg-card">
                  <summary className="flex items-center justify-between p-4 cursor-pointer font-medium text-foreground hover:text-foreground/80 transition-colors">
                    {faq.question}
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-open:rotate-90" />
                  </summary>
                  <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </motion.section>
        )}

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-12"
          >
            <h2 className="text-xl font-bold text-foreground mb-6">Related Tools</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedTools.map((related) => {
                const RelatedIcon = (LucideIcons as any)[related.icon] || Sparkles;
                const relColors =
                  {
                    blue: 'text-blue-500 bg-blue-500/10',
                    emerald: 'text-emerald-500 bg-emerald-500/10',
                    violet: 'text-violet-500 bg-violet-500/10',
                    rose: 'text-rose-500 bg-rose-500/10',
                    amber: 'text-amber-500 bg-amber-500/10',
                  }[related.accentColor] || 'text-blue-500 bg-blue-500/10';
                const [textCls, bgCls] = relColors.split(' ');

                return (
                  <Link
                    key={related.slug}
                    href={`/free-tools/${related.slug}`}
                    className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
                        bgCls
                      )}
                    >
                      <RelatedIcon className={cn('h-5 w-5', textCls)} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-foreground text-sm">{related.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {related.tagline}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
}
