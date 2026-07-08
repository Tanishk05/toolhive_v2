'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';

export interface UnifiedLandingTemplateProps {
  hero: {
    title: React.ReactNode;
    description: string;
    badge: string;
    icon: string;
    accentColor: string; // e.g., 'text-ai-tools', 'text-agents'
    accentBg: string; // e.g., 'bg-ai-tools/10'
  };
  features?: {
    title: string;
    description: string;
    icon: string;
  }[];
  children?: React.ReactNode; // For dynamic grids, empty states, trending sections, etc.
  faqs?: {
    question: string;
    answer: string;
  }[];
  cta?: {
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
  };
}

export function UnifiedLandingTemplate({
  hero,
  features,
  children,
  faqs,
  cta,
}: UnifiedLandingTemplateProps) {
  return (
    <MarketplaceLayout
      hero={
        <div
          className="relative w-full overflow-hidden bg-background"
          style={{
            paddingTop: 'calc(var(--navbar-height) + var(--hero-offset))',
            paddingBottom: '48px',
          }}
        >
          <div
            className={`absolute top-0 right-0 w-[500px] h-[500px] ${hero.accentBg} blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3 opacity-30 pointer-events-none`}
          />
          <div className="container mx-auto px-6 relative z-10">
            <div
              className="max-w-4xl mx-auto text-center"
              style={{ maxWidth: 'var(--hero-max-width)' }}
            >
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${hero.accentBg} border border-current/10 ${hero.accentColor} text-sm font-bold tracking-wide uppercase mb-5`}
              >
                <Icon name={hero.icon as any} size={16} />
                {hero.badge}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-5xl md:text-6xl font-black tracking-tight mb-6"
              >
                {hero.title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8"
              >
                {hero.description}
              </motion.p>
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full relative z-10">
        {/* FEATURES OVERVIEW */}
        {features && features.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24 max-w-5xl mx-auto">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 rounded-3xl bg-card border border-border/50 hover:bg-card/80 transition-colors"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${hero.accentBg} ${hero.accentColor} flex items-center justify-center mb-6`}
                >
                  <Icon name={feature.icon as any} size={24} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* DYNAMIC CONTENT AREA */}
        <div className="mb-24">{children}</div>

        {/* FAQS */}
        {faqs && faqs.length > 0 && (
          <div className="max-w-3xl mx-auto mb-24">
            <h2 className="text-3xl font-bold mb-8 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-card border border-border/50">
                  <h4 className="text-lg font-bold mb-2">{faq.question}</h4>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        {cta && (
          <div className="max-w-4xl mx-auto">
            <div
              className={`rounded-[3rem] p-12 md:p-16 ${hero.accentBg} border border-current/10 relative overflow-hidden text-center`}
            >
              <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-black mb-6">{cta.title}</h2>
                <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                  {cta.description}
                </p>
                <Link href={cta.primaryHref}>
                  <button
                    className={`px-8 py-4 rounded-full bg-primary text-primary-foreground text-lg font-bold shadow-xl hover:scale-105 transition-transform`}
                  >
                    {cta.primaryLabel}
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </MarketplaceLayout>
  );
}
