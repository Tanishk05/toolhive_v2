'use client';

import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, ExternalLink, Link as LinkIcon, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface QuickPreviewProps {
  slug: string | null;
  onClose: () => void;
}

export function QuickPreview({ slug, onClose }: QuickPreviewProps) {
  // In a real implementation, we would SWR/fetch the tool data by slug here
  // For the architectural demonstration, we use mocked data if a slug is present
  const isOpen = !!slug;

  const mockTool = {
    title: 'Example AI Tool',
    description: 'This is a powerful AI tool that helps you do amazing things automatically.',
    type: 'TOOL',
    pricing: 'Freemium',
    tags: ['Generative AI', 'Writing', 'Marketing'],
    verified: true,
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-2xl translate-x-[-50%] translate-y-[-50%] gap-4 border border-border/50 bg-card p-6 shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-3xl">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center font-bold text-2xl text-muted-foreground border border-border/50">
                {mockTool.title.charAt(0)}
              </div>
              <div>
                <Dialog.Title className="text-2xl font-bold text-foreground flex items-center gap-2">
                  {mockTool.title}
                  {mockTool.verified && <ShieldCheck className="w-5 h-5 text-green-500" />}
                </Dialog.Title>
                <Dialog.Description className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mt-1">
                  {mockTool.type} • {mockTool.pricing}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="rounded-full p-2 hover:bg-muted transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </Dialog.Close>
          </div>

          <div className="my-6 space-y-6">
            <p className="text-muted-foreground text-lg leading-relaxed">{mockTool.description}</p>

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">Top Features</h4>
              <ul className="grid grid-cols-2 gap-2">
                {['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {mockTool.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-8 pt-6 border-t border-border/50">
            <Link
              href={`/tools/${slug}`}
              className="flex-1 bg-primary text-primary-foreground text-center py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
            >
              View Full Profile <ExternalLink className="w-4 h-4" />
            </Link>
            <button className="px-6 py-3 rounded-xl border border-border/50 font-bold hover:bg-muted transition-colors flex items-center gap-2">
              <LinkIcon className="w-4 h-4" /> Copy Link
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
