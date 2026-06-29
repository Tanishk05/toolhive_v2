import * as React from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';

export const metadata = {
  title: 'Cookie Policy - ToolHive',
  description: 'How we use cookies.',
};

export default function CookiePolicyPage() {
  return (
    <>
      <PublicNav />
      <main className="flex min-h-screen flex-col pt-32 pb-24">
        <div className="container px-6 mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight mb-8">Cookie Policy</h1>
          <div className="prose prose-invert prose-lg max-w-none">
            <p className="text-muted-foreground mb-4">Last updated: June 2026</p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              We use cookies to improve your experience on our site. (This is a placeholder for the
              actual cookie policy.)
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
