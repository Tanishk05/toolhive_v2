'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { RefreshCw, Lock, Unlock, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/utils';

interface ColorEntry {
  hex: string;
  locked: boolean;
}

function randomHSL(): [number, number, number] {
  return [Math.random() * 360, 50 + Math.random() * 40, 40 + Math.random() * 30];
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToRGB(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

function hexToHSL(hex: string): string {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function isLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128;
}

export function ColorPaletteTool() {
  const [colors, setColors] = React.useState<ColorEntry[]>([]);
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null);
  const [format, setFormat] = React.useState<'hex' | 'rgb' | 'hsl'>('hex');
  const { trackGenerate, trackCopy } = useToolAnalytics('color-palette-generator');

  const generate = React.useCallback(() => {
    const baseHue = Math.random() * 360;
    setColors((prev) =>
      Array.from({ length: 5 }, (_, i) => {
        if (prev[i]?.locked) return prev[i];
        const hue = (baseHue + i * 72 + (Math.random() - 0.5) * 30) % 360;
        const sat = 55 + Math.random() * 35;
        const light = 35 + Math.random() * 35;
        return { hex: hslToHex(hue, sat, light), locked: false };
      })
    );
    trackGenerate();
  }, [trackGenerate]);

  React.useEffect(() => {
    generate();
  }, [generate]);

  // Keyboard shortcut: Space to regenerate
  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [generate]);

  const toggleLock = (index: number) => {
    setColors((prev) => prev.map((c, i) => (i === index ? { ...c, locked: !c.locked } : c)));
  };

  const getFormattedColor = (hex: string) => {
    if (format === 'rgb') return hexToRGB(hex);
    if (format === 'hsl') return hexToHSL(hex);
    return hex.toUpperCase();
  };

  const copyColor = async (hex: string, index: number) => {
    try {
      await navigator.clipboard.writeText(getFormattedColor(hex));
      setCopiedIdx(index);
      trackCopy();
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          {(['hex', 'rgb', 'hsl'] as const).map((f) => (
            <Button
              key={f}
              variant={format === f ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFormat(f)}
            >
              {f.toUpperCase()}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <kbd className="hidden sm:inline-flex h-6 items-center gap-1 rounded border border-border bg-muted px-2 font-mono text-[10px] text-muted-foreground">
            Space
          </kbd>
          <Button onClick={generate} size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Generate
          </Button>
        </div>
      </div>

      {/* Palette */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-0 sm:gap-0 rounded-2xl overflow-hidden border border-border">
        {colors.map((color, i) => {
          const light = isLight(color.hex);
          const textColor = light ? 'text-gray-900' : 'text-white';
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="relative flex flex-col items-center justify-center p-6 sm:p-8 min-h-[140px] sm:min-h-[280px] cursor-pointer group"
              style={{ backgroundColor: color.hex }}
              onClick={() => copyColor(color.hex, i)}
            >
              {/* Lock Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLock(i);
                }}
                className={cn(
                  'absolute top-3 right-3 p-1.5 rounded-lg transition-opacity',
                  'opacity-0 group-hover:opacity-100',
                  light ? 'hover:bg-black/10' : 'hover:bg-white/10'
                )}
                aria-label={color.locked ? 'Unlock color' : 'Lock color'}
              >
                {color.locked ? (
                  <Lock className={cn('h-4 w-4', textColor)} />
                ) : (
                  <Unlock className={cn('h-4 w-4', textColor)} />
                )}
              </button>

              {/* Color value */}
              <div className="text-center">
                <span className={cn('font-mono text-sm font-bold', textColor)}>
                  {copiedIdx === i ? (
                    <span className="flex items-center gap-1">
                      <Check className="h-4 w-4" /> Copied!
                    </span>
                  ) : (
                    getFormattedColor(color.hex)
                  )}
                </span>
              </div>

              {color.locked && (
                <Lock
                  className={cn('absolute bottom-3 left-3 h-3.5 w-3.5 opacity-50', textColor)}
                />
              )}
            </motion.div>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Click any color to copy · Press{' '}
        <kbd className="px-1 py-0.5 rounded border border-border bg-muted text-[10px]">Space</kbd>{' '}
        to generate new palette · Click 🔒 to lock colors
      </p>
    </div>
  );
}
