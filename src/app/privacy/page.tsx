import * as React from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';

export const metadata = {
  title: 'Privacy Policy - ToolHive',
  description: 'How we handle your data.',
};

export default function PrivacyPage() {
  return (
    <>
      <PublicNav />
      <main className="flex min-h-screen flex-col pt-32 pb-24">
        <div className="container px-6 mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight mb-8">Privacy Policy</h1>
          <div className="prose prose-invert prose-lg max-w-none">
            <p className="text-muted-foreground mb-4">Last updated: June 2026</p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              At ToolHive, we take your privacy seriously. This policy describes what personal
              information we collect and how we use it. (This is a placeholder for the actual
              privacy policy.)
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
