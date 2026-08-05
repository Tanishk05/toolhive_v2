'use client';

import React from 'react';
import { Save, Eye, Play } from 'lucide-react';

interface BottomToolbarProps {
  onSave?: () => void;
  onPreview?: () => void;
  onRun?: () => void;
}

export function BottomToolbar({ onSave, onPreview, onRun }: BottomToolbarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-foreground/10 bg-background/95 backdrop-blur-md pb-safe xl:hidden">
      <div className="flex items-center justify-around px-4 py-2 gap-2 max-w-lg mx-auto">
        <button
          onClick={onSave}
          className="flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl hover:bg-foreground/5 active:scale-[0.96] transition-all min-h-[48px] justify-center text-muted-foreground/70 hover:text-foreground"
          aria-label="Save project"
        >
          <Save className="w-5 h-5" />
          <span className="text-[11px] font-semibold">Save</span>
        </button>
        <button
          onClick={onPreview}
          className="flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl hover:bg-foreground/5 active:scale-[0.96] transition-all min-h-[48px] justify-center text-muted-foreground/70 hover:text-foreground"
          aria-label="Preview project"
        >
          <Eye className="w-5 h-5" />
          <span className="text-[11px] font-semibold">Preview</span>
        </button>
        <button
          onClick={onRun}
          className="flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl bg-primary/10 hover:bg-primary/15 active:scale-[0.96] transition-all min-h-[48px] justify-center text-primary"
          aria-label="Run project"
        >
          <Play className="w-5 h-5" />
          <span className="text-[11px] font-semibold">Run</span>
        </button>
      </div>
    </div>
  );
}
