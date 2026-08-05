'use client';

import * as React from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  FREE_TOOLS,
  FREE_TOOL_CATEGORIES,
  searchFreeTools,
  type FreeToolCategory,
} from '@/config/free-tools';
import { FreeToolCard } from '@/components/free-tools/FreeToolCard';
import { ToolSearch } from '@/components/free-tools/ToolSearch';
import { cn } from '@/utils';
import {
  Sparkles,
  Heart,
  FolderOpen,
  Code2,
  Type,
  Palette,
  Shield,
  Star,
  Monitor,
  Lock,
  Zap,
  TrendingUp,
  ArrowRight,
  Search,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const CATEGORY_ICONS: Record<string, any> = { Code2, Type, Palette, Shield, Sparkles };

// Curated collections
const COLLECTIONS = [
  {
    name: 'Frontend Essentials',
    description: 'Everything you need for frontend development',
    slugs: ['json-formatter', 'color-palette-generator', 'case-converter', 'lorem-ipsum-generator'],
  },
  {
    name: 'Security Toolkit',
    description: 'Cryptographic and security utilities',
    slugs: ['password-generator', 'hash-generator', 'base64-encoder-decoder', 'uuid-generator'],
  },
  {
    name: 'Text Utilities',
    description: 'Write, count, and transform text',
    slugs: ['word-counter', 'lorem-ipsum-generator', 'case-converter'],
  },
];

const fadeUp: any = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
};

export function FreeToolsDirectoryClient() {
  const { data: session } = useSession();
  const [search, setSearch] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<FreeToolCategory | 'all'>('all');
  const [favorites, setFavorites] = React.useState<string[]>([]);
  const [collections, setCollections] = React.useState<
    { _id: string; name: string; toolSlugs: string[] }[]
  >([]);
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = React.useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  React.useEffect(() => {
    if (!session?.user) return;
    Promise.all([
      fetch('/api/free-tools/favorites').then((r) => r.json()),
      fetch('/api/free-tools/collections').then((r) => r.json()),
    ])
      .then(([favData, colData]) => {
        setFavorites(favData.favorites || []);
        setCollections(colData.collections || []);
      })
      .catch(() => {});
  }, [session?.user]);

  // Update indicator position
  React.useEffect(() => {
    if (!tabsRef.current) return;
    const activeButton = tabsRef.current.querySelector('[data-active="true"]') as HTMLElement;
    if (activeButton) {
      setIndicatorStyle({
        left: activeButton.offsetLeft,
        width: activeButton.offsetWidth,
      });
    }
  }, [activeCategory]);

  let filteredTools = search ? searchFreeTools(search) : FREE_TOOLS;
  if (activeCategory !== 'all')
    filteredTools = filteredTools.filter((t) => t.category === activeCategory);

  const featuredTools = FREE_TOOLS.filter((t) => t.isFeatured);
  const newTools = FREE_TOOLS.filter((t) => t.isNew);
  const categories = Object.entries(FREE_TOOL_CATEGORIES) as [
    FreeToolCategory,
    { label: string; icon: string; color: string },
  ][];

  const isFiltering = search || activeCategory !== 'all';

  return (
    <div className="min-h-screen bg-background">
      {/* ═══════════════ HERO ═══════════════ */}
      <div className="relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.025]"
            style={{ background: 'radial-gradient(ellipse, var(--foreground), transparent 70%)' }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto px-5 sm:px-6 pt-32 sm:pt-36 pb-14">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          >
            {/* Eyebrow */}
            <motion.div variants={fadeUp} className="flex justify-center mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border/60 bg-muted/40 text-xs font-medium text-muted-foreground tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Privacy-first &middot; No login required
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={fadeUp}
              className="text-center text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] mb-4"
            >
              Online tools,
              <br />
              <span className="text-muted-foreground">done right.</span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={fadeUp}
              className="text-center text-base sm:text-lg text-muted-foreground max-w-md mx-auto mb-10 leading-relaxed"
            >
              Beautifully crafted utilities that respect your privacy and run entirely in your
              browser.
            </motion.p>

            {/* Search */}
            <motion.div variants={fadeUp} className="max-w-lg mx-auto mb-12">
              <ToolSearch
                value={search}
                onChange={setSearch}
                placeholder="Search all utilities..."
                size="large"
              />
            </motion.div>

            {/* Quick stats */}
            <motion.div variants={fadeUp} className="grid grid-cols-4 max-w-sm mx-auto gap-1">
              {[
                { v: `${FREE_TOOLS.length}+`, l: 'Tools' },
                { v: '100%', l: 'Client-side' },
                { v: 'Zero', l: 'Tracking' },
                { v: 'Instant', l: 'Results' },
              ].map((s) => (
                <div key={s.l} className="text-center py-2">
                  <div className="text-sm font-semibold text-foreground">{s.v}</div>
                  <div className="text-[11px] text-muted-foreground/50">{s.l}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* ═══════════════ MAIN CONTENT ═══════════════ */}
      <main className="max-w-5xl mx-auto px-5 sm:px-6">
        {/* ── Category Tabs (Segmented Control) ── */}
        <div className="sticky top-[60px] z-30 -mx-5 sm:-mx-6 px-5 sm:px-6 py-4 bg-background/80 backdrop-blur-lg border-b border-border/40">
          <div
            ref={tabsRef}
            className="relative flex items-center gap-0.5 overflow-x-auto no-scrollbar"
            role="tablist"
          >
            {/* Animated indicator */}
            <motion.div
              className="absolute top-0 bottom-0 rounded-lg bg-foreground"
              animate={{ left: indicatorStyle.left, width: indicatorStyle.width }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              style={{ height: '100%' }}
            />

            <button
              data-active={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={cn(
                'relative z-10 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors duration-200',
                activeCategory === 'all'
                  ? 'text-background'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              role="tab"
              aria-selected={activeCategory === 'all'}
            >
              All
              <span className="text-[11px] opacity-50">({FREE_TOOLS.length})</span>
            </button>

            {categories.map(([key, cat]) => {
              const CatIcon = CATEGORY_ICONS[cat.icon] || Sparkles;
              const count = FREE_TOOLS.filter((t) => t.category === key).length;
              return (
                <button
                  key={key}
                  data-active={activeCategory === key}
                  onClick={() => setActiveCategory(key)}
                  className={cn(
                    'relative z-10 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors duration-200',
                    activeCategory === key
                      ? 'text-background'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  role="tab"
                  aria-selected={activeCategory === key}
                >
                  <CatIcon className="h-3.5 w-3.5" />
                  {cat.label}
                  <span className="text-[11px] opacity-50">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Content Sections ── */}
        <div className="py-10 space-y-16">
          {/* User Favorites */}
          {session?.user && favorites.length > 0 && !isFiltering && (
            <motion.section initial="hidden" animate="visible" variants={fadeUp}>
              <SectionHeader
                icon={<Heart className="h-4 w-4 text-rose-400" />}
                title="Your Favorites"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {FREE_TOOLS.filter((t) => favorites.includes(t.slug)).map((tool, i) => (
                  <FreeToolCard key={tool.slug} tool={tool} isFavorited index={i} />
                ))}
              </div>
            </motion.section>
          )}

          {/* User Collections */}
          {session?.user && collections.length > 0 && !isFiltering && (
            <motion.section initial="hidden" animate="visible" variants={fadeUp}>
              <SectionHeader
                icon={<FolderOpen className="h-4 w-4 text-violet-400" />}
                title="Your Collections"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {collections.map((col) => (
                  <CollectionCard key={col._id} collection={col} />
                ))}
              </div>
            </motion.section>
          )}

          {/* Featured */}
          {!isFiltering && (
            <motion.section
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <SectionHeader
                icon={<Star className="h-4 w-4 text-amber-400" />}
                title="Featured"
                count={featuredTools.length}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {featuredTools.map((tool, i) => (
                  <FreeToolCard
                    key={tool.slug}
                    tool={tool}
                    isFavorited={favorites.includes(tool.slug)}
                    index={i}
                    variant="featured"
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* Recently Added */}
          {!isFiltering && newTools.length > 0 && (
            <motion.section
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <SectionHeader
                icon={<Sparkles className="h-4 w-4 text-emerald-400" />}
                title="Recently Added"
                count={newTools.length}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {newTools.map((tool, i) => (
                  <FreeToolCard
                    key={tool.slug}
                    tool={tool}
                    isFavorited={favorites.includes(tool.slug)}
                    index={i}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* Curated Collections */}
          {!isFiltering && (
            <motion.section
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <SectionHeader
                icon={<FolderOpen className="h-4 w-4 text-blue-400" />}
                title="Collections"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {COLLECTIONS.map((col) => {
                  const tools = col.slugs
                    .map((s) => FREE_TOOLS.find((t) => t.slug === s))
                    .filter(Boolean);
                  return (
                    <div
                      key={col.name}
                      className="rounded-xl border border-border/60 bg-card p-5 hover:border-border transition-colors"
                    >
                      <h3 className="text-sm font-semibold text-foreground mb-1">{col.name}</h3>
                      <p className="text-[13px] text-muted-foreground mb-4">{col.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {tools.map((tool: any) => {
                          const TIcon = (LucideIcons as any)[tool.icon] || Sparkles;
                          return (
                            <Link
                              key={tool.slug}
                              href={`/free-tools/${tool.slug}`}
                              className="inline-flex items-center gap-1 text-[12px] px-2 py-1 rounded-md bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            >
                              <TIcon className="h-3 w-3" />
                              {tool.name}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* All Tools / Search Results */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
          >
            <div className="flex items-baseline justify-between mb-5">
              <h2 className="text-lg font-semibold text-foreground tracking-tight">
                {search
                  ? `Results for "${search}"`
                  : activeCategory !== 'all'
                    ? FREE_TOOL_CATEGORIES[activeCategory].label
                    : 'All Utilities'}
              </h2>
              <span className="text-[13px] text-muted-foreground tabular-nums">
                {filteredTools.length} tools
              </span>
            </div>

            {filteredTools.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/60 py-20 text-center">
                <Search className="h-8 w-8 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-sm font-medium text-foreground mb-1">No tools found</p>
                <p className="text-[13px] text-muted-foreground">
                  Try adjusting your search or filters
                </p>
                <button
                  onClick={() => {
                    setSearch('');
                    setActiveCategory('all');
                  }}
                  className="mt-4 text-[13px] font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <LayoutGroup>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  <AnimatePresence mode="popLayout">
                    {filteredTools.map((tool, i) => (
                      <FreeToolCard
                        key={tool.slug}
                        tool={tool}
                        isFavorited={favorites.includes(tool.slug)}
                        index={i}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </LayoutGroup>
            )}
          </motion.section>

          {/* Privacy Promise */}
          {!isFiltering && (
            <motion.section
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
              className="border-t border-b border-border/60 py-14 my-6"
            >
              <div className="max-w-lg mx-auto text-center">
                <Lock className="h-5 w-5 text-muted-foreground/40 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2 tracking-tight">
                  Your data never leaves your browser.
                </h3>
                <p className="text-[14px] text-muted-foreground leading-relaxed">
                  Every utility on ToolHive runs entirely client-side using the Web Crypto API and
                  standard browser APIs. Nothing is sent to our servers. Nothing is stored. Nothing
                  is logged.
                </p>
              </div>
            </motion.section>
          )}

          {/* Footer CTA */}
          {!isFiltering && (
            <motion.section
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
              className="text-center py-8"
            >
              <p className="text-[14px] text-muted-foreground mb-4">
                Have a tool suggestion? We're always building.
              </p>
              <Link href="/contact">
                <span className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border hover:bg-muted text-sm font-medium transition-colors cursor-pointer">
                  Request a tool
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
                </span>
              </Link>
            </motion.section>
          )}
        </div>
      </main>
    </div>
  );
}

/* ── Shared Components ── */

function SectionHeader({
  icon,
  title,
  count,
}: {
  icon: React.ReactNode;
  title: string;
  count?: number;
}) {
  return (
    <div className="flex items-center gap-2 mb-5">
      {icon}
      <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">{title}</h2>
      {count !== undefined && (
        <span className="text-[11px] text-muted-foreground/50 tabular-nums">({count})</span>
      )}
    </div>
  );
}

function CollectionCard({
  collection,
}: {
  collection: { _id: string; name: string; toolSlugs: string[] };
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4 hover:border-border transition-colors">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-foreground truncate">{collection.name}</h3>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {collection.toolSlugs.length} tools
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {collection.toolSlugs.slice(0, 4).map((slug) => {
          const tool = FREE_TOOLS.find((t) => t.slug === slug);
          if (!tool) return null;
          const TIcon = (LucideIcons as any)[tool.icon] || Sparkles;
          return (
            <Link
              key={slug}
              href={`/free-tools/${slug}`}
              className="inline-flex items-center gap-1 text-[12px] px-2 py-1 rounded-md bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <TIcon className="h-3 w-3" />
              {tool.name}
            </Link>
          );
        })}
        {collection.toolSlugs.length > 4 && (
          <span className="text-[11px] text-muted-foreground/50 px-2 py-1">
            +{collection.toolSlugs.length - 4}
          </span>
        )}
      </div>
    </div>
  );
}
