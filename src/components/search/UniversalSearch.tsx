'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  X,
  Wrench,
  Bot,
  Server,
  MessagesSquare,
  Workflow,
  Brain,
  Code2,
  Building,
  Users,
  Box,
  FileText,
  Database,
  FolderArchive,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SEARCH_MODES = [
  { key: 'ALL', label: 'All' },
  { key: 'TOOL', label: 'Tools' },
  { key: 'AGENT', label: 'Agents' },
  { key: 'MCP_SERVER', label: 'MCP' },
  { key: 'PROMPT', label: 'Prompts' },
  { key: 'WORKFLOW', label: 'Workflows' },
  { key: 'MODEL', label: 'Models' },
  { key: 'API', label: 'APIs' },
  { key: 'COMPANY', label: 'Companies' },
  { key: 'POST', label: 'Community' },
  { key: 'DEVELOPER', label: 'Developers' },
];

const TYPE_ICONS: Record<string, any> = {
  TOOL: Wrench,
  AGENT: Bot,
  MCP_SERVER: Server,
  BLUEPRINT: Box,
  PROMPT: MessagesSquare,
  WORKFLOW: Workflow,
  TEMPLATE: FileText,
  PACK: Box,
  MODEL: Brain,
  API: Code2,
  COMPANY: Building,
  DEVELOPER: Users,
  ORGANIZATION: Building,
  PROJECT: Database,
  POST: Users,
  COLLECTION: FolderArchive,
};

interface SearchGroup {
  label: string;
  items: Array<{
    _id: string;
    slug: string;
    title: string;
    type: string;
    description?: string;
  }>;
}

export function UniversalSearch() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('ALL');
  const [groups, setGroups] = useState<Record<string, SearchGroup>>({});
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const performSearch = useCallback(async (q: string, m: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      params.set('mode', m);
      if (!q) params.set('trending', 'true');
      params.set('limit', '24');

      const res = await fetch(`/api/search/universal?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setGroups(data.data.groups || {});
      }
    } catch {
      setGroups({});
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search on query change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      performSearch(query, mode);
    }, 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, mode, performSearch]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const totalResults = Object.values(groups).reduce((sum, g) => sum + g.items.length, 0);
  const hasResults = totalResults > 0;

  function getEntityUrl(type: string, slug: string): string {
    const routes: Record<string, string> = {
      TOOL: '/tools',
      AGENT: '/agents',
      MCP_SERVER: '/mcp',
      PROMPT: '/prompts',
      WORKFLOW: '/workflows',
      MODEL: '/models',
      API: '/models',
      COMPANY: '/tools',
      DEVELOPER: '/developers',
      ORGANIZATION: '/community',
      PROJECT: '/community',
      POST: '/community',
      COLLECTION: '/collections',
    };
    return `${routes[type] || '/discover'}/${slug}`;
  }

  return (
    <div ref={containerRef} className="w-full max-w-4xl mx-auto relative z-50">
      {/* Search Input */}
      <motion.div
        className="relative group"
        initial={false}
        animate={{ scale: isOpen ? 1.02 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-700 pointer-events-none" />
        <div className="relative flex items-center bg-card/60 backdrop-blur-2xl border border-border/50 rounded-2xl shadow-2xl focus-within:border-primary/50 transition-colors overflow-hidden">
          <div className="pl-6 text-muted-foreground group-focus-within:text-primary transition-colors">
            <Search className="w-6 h-6" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search tools, agents, MCP servers, models, prompts, research..."
            className="w-full h-20 px-5 bg-transparent text-xl font-medium text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setIsOpen(false);
              }}
              className="pr-6 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          {/* Keyboard shortcut hint */}
          {!query && !isOpen && (
            <div className="hidden sm:flex pr-6 items-center">
              <kbd className="inline-flex items-center justify-center rounded border border-border/50 bg-muted/50 px-2.5 py-1 text-sm font-medium text-muted-foreground shadow-sm">
                <span className="text-xs mr-1">⌘</span>K
              </kbd>
            </div>
          )}
        </div>
      </motion.div>

      {/* Mode Tabs */}
      <div className="flex gap-2 mt-6 overflow-x-auto pb-2 scrollbar-none justify-start md:justify-center px-4 md:px-0">
        {SEARCH_MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => {
              setMode(m.key);
              setIsOpen(true);
            }}
            className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
              mode === m.key
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105'
                : 'bg-card/50 text-muted-foreground hover:bg-card hover:text-foreground border border-transparent hover:border-border/50 backdrop-blur-sm'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Results Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute top-[calc(100%+0.5rem)] left-0 right-0 bg-card/80 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] max-h-[65vh] overflow-y-auto z-50 p-2"
          >
            {isLoading && (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <span className="text-sm font-medium">Searching the ecosystem...</span>
              </div>
            )}

            {!isLoading && !hasResults && query && (
              <div className="p-12 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-muted-foreground/50" />
                </div>
                <p className="text-lg font-medium text-foreground">
                  No results found for &quot;{query}&quot;
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Try a different search or browse the ecosystem below
                </p>
              </div>
            )}

            {!isLoading && hasResults && (
              <div className="p-2 space-y-6">
                {Object.entries(groups).map(([type, group]) => {
                  const IconComponent = TYPE_ICONS[type] || Box;
                  return (
                    <div
                      key={type}
                      className="animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both"
                      style={{ animationDelay: '50ms' }}
                    >
                      <div className="flex items-center gap-2 px-4 py-2 mb-2 sticky top-0 bg-card/80 backdrop-blur-xl z-10 rounded-lg">
                        <IconComponent className="w-4 h-4 text-primary" />
                        <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                          {group.label}
                        </span>
                        <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded-full text-muted-foreground/70">
                          {group.items.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {group.items.slice(0, 6).map((item) => (
                          <Link
                            key={item._id}
                            href={getEntityUrl(type, item.slug)}
                            onClick={() => setIsOpen(false)}
                            className="flex items-start gap-4 px-4 py-3 rounded-2xl hover:bg-muted/60 transition-all duration-300 cursor-pointer group/item hover:scale-[1.01]"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-base text-foreground group-hover/item:text-primary transition-colors truncate">
                                {item.title}
                              </div>
                              {item.description && (
                                <div className="text-sm text-muted-foreground truncate mt-1">
                                  {item.description}
                                </div>
                              )}
                            </div>
                            <div className="opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center justify-center text-primary/50">
                              →
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isLoading && !query && !hasResults && (
              <div className="p-12 text-center text-muted-foreground text-sm font-medium">
                Start typing to search the AI ecosystem
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
