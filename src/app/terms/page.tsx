import * as React from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';

export const metadata = {
  title: 'Terms of Service - ToolHive',
  description: 'Terms and conditions for using ToolHive.',
};

export default function TermsPage() {
  return (
    <>
      <PublicNav />
      <main className="flex min-h-screen flex-col pt-32 pb-24">
        <div className="container px-6 mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight mb-8">Terms of Service</h1>
          <div className="prose prose-invert prose-lg max-w-none">
            <p className="text-muted-foreground mb-4">Last updated: June 2026</p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              By using ToolHive, you agree to these terms. Please read them carefully. (This is a
              placeholder for the actual terms of service.)
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
