'use client';

import * as React from 'react';
import { Canvas } from '@react-three/fiber';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const ParticleNetwork = dynamic(
  () => import('./ParticleNetwork').then((mod) => mod.ParticleNetwork),
  { ssr: false }
);
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useReducedMotion } from 'framer-motion';

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/discover?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background pt-20">
      {/* 3D Background */}
      {!prefersReducedMotion && (
        <div
          className="absolute inset-0 z-0 opacity-80"
          style={{
            maskImage: 'radial-gradient(circle at center, black 10%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 10%, transparent 70%)',
          }}
        >
          <Canvas camera={{ position: [0, 0, 10], fov: 60 }}>
            <React.Suspense fallback={null}>
              <ambientLight intensity={0.5} />
              <ParticleNetwork />
            </React.Suspense>
          </Canvas>
        </div>
      )}

      {/* Hero Content */}
      <div className="container relative z-10 px-6 mx-auto flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="max-w-3xl space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-foreground/5 border border-border backdrop-blur-md text-sm font-medium text-primary shadow-[0_0_15px_rgba(59,130,246,0.15)] mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            ToolHive V5 Beta is Live
          </div>

          <h1 className="text-5xl md:text-[5rem] font-extrabold tracking-tighter leading-[1.05] text-foreground">
            The AI Productivity <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-indigo-400">
              Operating System
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-normal leading-relaxed">
            Discover, compare, organize, and apply the world's best AI tools and workflows to
            accelerate your actual work.
          </p>

          {/* Premium Search Prompt */}
          <div className="w-full max-w-2xl mx-auto mt-12 bg-card/40 backdrop-blur-xl border border-border rounded-2xl p-2 shadow-2xl">
            <form onSubmit={handleSearch} className="relative flex items-center">
              <div className="absolute left-4 text-muted-foreground">
                <Icon name="Search" size={20} />
              </div>
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What are you trying to accomplish? (e.g. Automate customer support)"
                className="w-full pl-12 pr-32 h-14 bg-transparent border-none text-lg focus-visible:ring-0 shadow-none"
              />
              <div className="absolute right-2">
                <Button
                  type="submit"
                  size="lg"
                  className="h-10 px-6 rounded-xl font-semibold shadow-md"
                >
                  Start Exploring
                </Button>
              </div>
            </form>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-8 pt-8">
            <p className="text-sm text-muted-foreground w-full mb-2">Popular outcomes:</p>
            {['Save Time', 'Create Content', 'Analyze Data', 'Build Startups'].map((tag) => (
              <button
                key={tag}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-foreground/5 border border-foreground/10 hover:bg-foreground/10 hover:border-foreground/20 transition-all text-muted-foreground hover:text-foreground"
              >
                {tag}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
