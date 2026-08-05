'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface CopilotFABProps {
  onClick: () => void;
  isLoading?: boolean;
}

export function CopilotFAB({ onClick, isLoading = false }: CopilotFABProps) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="fixed bottom-24 right-4 z-40 flex items-center gap-2 px-5 py-3.5 bg-primary text-primary-foreground rounded-full shadow-[0_4px_24px_rgba(250,250,250,0.15)] hover:shadow-[0_4px_32px_rgba(250,250,250,0.25)] transition-shadow min-h-[48px]"
      aria-label="Open AI Copilot"
    >
      <Sparkles className={`w-5 h-5 ${isLoading ? 'animate-pulse' : ''}`} />
      <span className="text-[13px] font-semibold tracking-tight">AI Copilot</span>
      <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl -z-10 animate-pulse" />
    </motion.button>
  );
}
