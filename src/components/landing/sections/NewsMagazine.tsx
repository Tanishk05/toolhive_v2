'use client';

import React from 'react';
import Link from 'next/link';
import { Telescope, ArrowRight, Clock, BookOpen, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface Article {
  title: string;
  summary: string;
  source: string;
  time: string; // pre-formatted time ago
  tag: string;
  slug: string;
}

interface NewsMagazineProps {
  articles: Article[];
}

export function NewsMagazine({ articles }: NewsMagazineProps) {
  if (!articles || articles.length === 0) {
    return (
      <section className="py-[120px] md:py-[180px] relative z-10">
        <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto p-12 border border-dashed border-border rounded-[3rem] bg-card/20 backdrop-blur-sm">
          <AlertCircle className="w-12 h-12 text-muted-foreground/50 mb-4" />
          <h2 className="text-2xl font-bold mb-2">No News Available</h2>
          <p className="text-muted-foreground">
            The AI Observatory is currently gathering new intelligence. Check back later for the
            latest research and updates.
          </p>
        </div>
      </section>
    );
  }

  const MAIN_ARTICLE = articles[0];
  const SECONDARY_ARTICLES = articles.slice(1, 4);

  return (
    <section className="py-[120px] md:py-[180px] relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-news/10 flex items-center justify-center text-news border border-news/20">
              <Telescope className="w-6 h-6" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">AI Observatory</h2>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl">
            The latest intelligence, research papers, and security advisories across the ecosystem.
          </p>
        </div>
        <Link href="/observatory">
          <button className="group flex items-center gap-2 px-6 py-3 rounded-full bg-card hover:bg-muted border border-border/50 hover:border-news/50 transition-all font-semibold text-sm">
            Open Observatory{' '}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Featured Article */}
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <Link href={`/observatory/news/${MAIN_ARTICLE.slug}`}>
            <div className="group h-full p-8 md:p-12 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border/50 hover:border-news/50 transition-all cursor-pointer flex flex-col relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-news/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

              <div className="flex items-center gap-3 mb-8 relative z-10">
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-news/10 text-news rounded-full">
                  {MAIN_ARTICLE.tag}
                </span>
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {MAIN_ARTICLE.time}
                </span>
              </div>

              <h3 className="text-3xl md:text-5xl font-bold leading-[1.15] mb-6 group-hover:text-news transition-colors relative z-10">
                {MAIN_ARTICLE.title}
              </h3>

              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-12 relative z-10">
                {MAIN_ARTICLE.summary}
              </p>

              <div className="mt-auto pt-8 border-t border-border/50 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-muted-foreground" />
                  <span className="font-semibold">{MAIN_ARTICLE.source}</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-news/10 flex items-center justify-center group-hover:bg-news group-hover:text-primary-foreground transition-colors text-news">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Secondary Articles */}
        {SECONDARY_ARTICLES.length > 0 && (
          <motion.div
            className="lg:col-span-5 flex flex-col gap-6"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {SECONDARY_ARTICLES.map((article, idx) => (
              <Link key={idx} href={`/observatory/news/${article.slug}`} className="flex-1">
                <div className="group h-full p-6 md:p-8 rounded-[2rem] bg-card/20 border border-border/30 hover:border-border transition-all cursor-pointer flex flex-col justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-muted/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="flex items-center gap-3 mb-4 relative z-10">
                    <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 bg-muted text-muted-foreground rounded">
                      {article.tag}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {article.time}
                    </span>
                  </div>

                  <h4 className="text-xl font-bold leading-snug mb-4 group-hover:text-primary transition-colors relative z-10">
                    {article.title}
                  </h4>

                  <div className="mt-auto flex items-center gap-2 text-sm text-muted-foreground relative z-10">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                    {article.source}
                  </div>
                </div>
              </Link>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
