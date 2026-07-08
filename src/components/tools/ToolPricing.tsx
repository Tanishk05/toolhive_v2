'use client';

import React from 'react';
import { DollarSign } from 'lucide-react';

interface ToolPricingProps {
  pricing?: string;
}

export function ToolPricing({ pricing }: ToolPricingProps) {
  if (!pricing) return null;

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute -right-10 -top-10 text-primary/5">
        <DollarSign className="w-40 h-40" />
      </div>

      <div className="relative z-10">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
          Pricing Model
        </h3>
        <div className="text-3xl font-black text-foreground">{pricing}</div>
        <button className="mt-6 w-full py-3 rounded-xl bg-muted text-foreground font-bold hover:bg-muted/80 transition-colors">
          View Detailed Pricing
        </button>
      </div>
    </div>
  );
}
