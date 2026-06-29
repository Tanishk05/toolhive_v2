import * as React from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';

export const metadata = {
  title: 'About ToolHive',
  description: 'Learn about our mission to build the AI Productivity Operating System.',
};

export default function AboutPage() {
  return (
    <>
      <PublicNav />
      <main className="flex min-h-screen flex-col pt-32 pb-24">
        <div className="container px-6 mx-auto max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">About ToolHive</h1>
          <div className="prose prose-invert prose-lg max-w-none">
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              We believe that AI is the most profound technological shift since the internet. But
              finding, organizing, and applying the right AI tools to actual work is still too
              difficult. That's why we're building ToolHive.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              To democratize AI productivity by providing a unified operating system where
              professionals can discover, compare, and integrate the world's best AI tools and
              workflows into their daily routines.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">The Platform</h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              ToolHive is not just another directory. It is a comprehensive ecosystem that bridges
              the gap between raw AI capabilities and tangible business outcomes. Through
              intelligent discovery, community curation, and seamless integration, we help you build
              your ultimate AI stack.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
