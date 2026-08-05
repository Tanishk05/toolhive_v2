'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils';

export interface Section {
  id: string;
  title: string;
  level: 1 | 2 | 3;
}

interface LegalLayoutProps {
  title: string;
  lastUpdated: string;
  sections: Section[];
  children: React.ReactNode;
}

export function LegalLayout({ title, lastUpdated, sections, children }: LegalLayoutProps) {
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -80% 0px' }
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-12 md:py-24 max-w-7xl">
        {/* Breadcrumb & Header */}
        <div className="mb-12 border-b border-border/50 pb-8">
          <nav className="flex items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-foreground">{title}</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">{title}</h1>
          <p className="text-muted-foreground">Last updated: {lastUpdated}</p>
        </div>

        <div className="flex flex-col md:flex-row gap-12 items-start relative">
          {/* Table of Contents - Sticky Sidebar */}
          <aside className="hidden md:block w-64 shrink-0 sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-6 custom-scrollbar">
            <h4 className="font-semibold text-sm tracking-wider uppercase text-muted-foreground mb-4">
              On this page
            </h4>
            <nav className="space-y-1">
              {sections.map((s) => (
                <Link
                  key={s.id}
                  href={`#${s.id}`}
                  className={cn(
                    'block text-sm py-1.5 transition-colors border-l-2 pl-4',
                    activeSection === s.id
                      ? 'border-primary text-primary font-medium'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  )}
                  style={{ paddingLeft: `${(s.level - 1) * 1 + 1}rem` }}
                >
                  {s.title}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 w-full max-w-3xl prose prose-slate dark:prose-invert prose-headings:scroll-mt-24 prose-a:text-primary hover:prose-a:text-primary/80 prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6 prose-p:text-muted-foreground prose-p:leading-relaxed">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
