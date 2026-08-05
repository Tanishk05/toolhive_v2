'use client';

import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Plus } from 'lucide-react';

interface VersionBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VersionBottomSheet({ isOpen, onClose }: VersionBottomSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        className="bg-background border-t border-border rounded-t-2xl p-0 max-h-[60vh]"
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-foreground/20" />
        </div>

        <SheetHeader className="px-6 pb-4 pt-2">
          <SheetTitle className="text-lg font-semibold text-foreground">Versions</SheetTitle>
        </SheetHeader>

        <div className="px-6 pb-6 space-y-2">
          {/* Current Draft */}
          <button
            onClick={onClose}
            className="w-full flex items-center gap-3 p-4 rounded-xl bg-foreground/5 border border-foreground/10 text-left min-h-[48px] active:scale-[0.98] transition-transform"
            aria-label="Select Current Draft"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_rgba(250,250,250,0.3)]" />
            <div className="flex-1">
              <span className="text-[14px] font-medium text-foreground/90">Current Draft</span>
              <span className="text-[11px] text-muted-foreground/50 block mt-0.5">Active</span>
            </div>
          </button>

          {/* Initial Blank */}
          <button
            onClick={onClose}
            className="w-full flex items-center gap-3 p-4 rounded-xl hover:bg-foreground/5 text-left min-h-[48px] active:scale-[0.98] transition-all"
            aria-label="Select Initial Blank"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-foreground/20" />
            <div className="flex-1">
              <span className="text-[14px] font-medium text-muted-foreground/70">
                Initial Blank
              </span>
            </div>
          </button>

          {/* Divider */}
          <div className="border-t border-border my-2" />

          {/* Create Version */}
          <button
            className="w-full flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-foreground/10 hover:border-foreground/20 hover:bg-foreground/[0.02] text-muted-foreground/60 hover:text-foreground/80 transition-all min-h-[48px] active:scale-[0.98]"
            aria-label="Create new version"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[13px] font-medium">Create Version</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
