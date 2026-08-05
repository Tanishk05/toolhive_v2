'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface VersionSelectorProps {
  currentVersion?: string;
  onOpen: () => void;
}

export function VersionSelector({
  currentVersion = 'Current Draft',
  onOpen,
}: VersionSelectorProps) {
  return (
    <button
      onClick={onOpen}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-foreground/5 border border-foreground/10 hover:border-foreground/20 hover:bg-foreground/[0.07] transition-all text-[13px] font-medium text-foreground/80 min-h-[44px] active:scale-[0.98]"
      aria-label="Select version"
      aria-haspopup="dialog"
    >
      <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
      <span className="truncate">{currentVersion}</span>
      <ChevronDown className="w-4 h-4 text-muted-foreground/50 shrink-0" />
    </button>
  );
}
