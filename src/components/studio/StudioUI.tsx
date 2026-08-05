'use client';

import React from 'react';
import { motion } from 'framer-motion';

// --- Selection Card ---
interface SelectionCardProps {
  icon?: any;
  title: string;
  description?: string;
  value: string;
  groupValue: string;
  onChange: (value: string) => void;
}

export function SelectionCard({
  icon: Icon,
  title,
  description,
  value,
  groupValue,
  onChange,
}: SelectionCardProps) {
  const isSelected = value === groupValue;

  return (
    <div
      onClick={() => onChange(value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onChange(value);
        }
      }}
      role="radio"
      aria-checked={isSelected}
      tabIndex={0}
      className={`relative p-4 rounded-xl border cursor-pointer transition-all group min-h-[48px] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        isSelected
          ? 'bg-primary/5 border-primary/50 shadow-[0_0_15px_rgba(255,255,255,0.05)]'
          : 'bg-foreground/[0.02] border-border hover:border-foreground/20 hover:bg-foreground/5'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
            isSelected
              ? 'bg-primary text-primary-foreground'
              : 'bg-foreground/5 text-muted-foreground group-hover:text-foreground'
          }`}
        >
          {Icon && <Icon className="w-4 h-4" />}
        </div>
        <div>
          <h4
            className={`text-[13px] font-semibold mb-1 transition-colors ${isSelected ? 'text-foreground' : 'text-foreground/80'}`}
          >
            {title}
          </h4>
          {description && (
            <p
              className={`text-[11px] leading-relaxed transition-colors ${isSelected ? 'text-foreground/70' : 'text-muted-foreground/60'}`}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      {isSelected && (
        <motion.div
          layoutId="active-selection-indicator"
          className="absolute -right-[1px] -top-[1px] w-2 h-2 rounded-full bg-primary"
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        />
      )}
    </div>
  );
}

// --- Segmented Control ---
interface SegmentedControlProps {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <div className="inline-flex bg-foreground/5 p-1 rounded-lg border border-border">
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`relative px-4 py-1.5 text-[12px] font-medium rounded-md transition-colors ${
              isSelected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'
            }`}
          >
            {isSelected && (
              <motion.div
                layoutId="segmented-control-bg"
                className="absolute inset-0 bg-foreground/10 rounded-md border border-foreground/10 shadow-sm"
                initial={false}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// --- Smart Slider ---
interface SmartSliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

export function SmartSlider({
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue = (v) => v.toString(),
}: SmartSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="relative pt-4 pb-2 w-full">
      <div className="flex items-end justify-between mb-3">
        <span className="text-[14px] font-semibold text-foreground">{formatValue(value)}</span>
      </div>
      <div className="relative h-1.5 bg-foreground/10 rounded-full cursor-pointer">
        <div
          className="absolute h-full bg-primary rounded-full"
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-primary border-2 border-background rounded-full shadow-sm pointer-events-none transition-transform"
          style={{ left: `calc(${percentage}% - 8px)` }}
        />
      </div>
      <div className="flex justify-between mt-2 text-[10px] font-bold text-muted-foreground/40 tracking-wider">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
}
