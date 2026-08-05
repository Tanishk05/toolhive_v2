'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity } from 'lucide-react';
import { LiveArchitectCopilot } from './LiveArchitectCopilot';

interface CopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: any;
  metrics: any;
  nodes: any;
  onUpdateArchitecture: (updates: any) => void;
  chat: any;
}

export function CopilotModal({
  isOpen,
  onClose,
  state,
  metrics,
  nodes,
  onUpdateArchitecture,
  chat,
}: CopilotModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: '100%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed inset-0 z-50 bg-background flex flex-col"
        >
          {/* Sticky Header */}
          <div className="h-14 border-b border-border px-4 flex items-center justify-between shrink-0 bg-background/95 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <div className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </div>
              <span className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground/80">
                AI Architect Copilot
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-muted-foreground/60 hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Close AI Copilot"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cost Summary */}
          <div className="px-4 py-3 border-b border-border">
            <div className="bg-foreground/[0.02] border border-border p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Est. Cost
                </span>
              </div>
              <span className="text-sm font-bold text-foreground">${metrics.cost}/mo</span>
            </div>
          </div>

          {/* Chat Area - fills remaining space */}
          <div className="flex-1 min-h-0">
            <LiveArchitectCopilot
              state={state}
              metrics={metrics}
              nodes={nodes}
              onUpdateArchitecture={onUpdateArchitecture}
              chat={chat}
              variant="modal"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
