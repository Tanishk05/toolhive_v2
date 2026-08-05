'use client';

import React from 'react';
import { Menu, Save, Play } from 'lucide-react';

interface MobileHeaderProps {
  projectName?: string;
  onMenuOpen: () => void;
  onSave?: () => void;
  onRun?: () => void;
}

export function MobileHeader({
  projectName = 'AI Stack Builder',
  onMenuOpen,
  onSave,
  onRun,
}: MobileHeaderProps) {
  return (
    <header className="h-14 border-b border-border bg-background/95 backdrop-blur-md flex items-center justify-between px-4 shrink-0 relative z-30 md:hidden">
      {/* Left: Hamburger + Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuOpen}
          className="p-2 -ml-1 text-muted-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-[14px] font-semibold text-foreground/90 truncate">{projectName}</h1>
      </div>

      {/* Right: Quick Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onSave}
          className="p-2 text-muted-foreground/60 hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label="Save project"
        >
          <Save className="w-4.5 h-4.5" />
        </button>
        <button
          onClick={onRun}
          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label="Run project"
        >
          <Play className="w-4.5 h-4.5" />
        </button>
      </div>
    </header>
  );
}
