'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { CopyButton } from '@/components/free-tools/CopyButton';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { RefreshCw, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

function generateUUID(): string {
  return crypto.randomUUID();
}

export function UuidGeneratorTool() {
  const [count, setCount] = React.useState(5);
  const [uuids, setUuids] = React.useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);
  const { trackGenerate, trackCopy } = useToolAnalytics('uuid-generator');

  const generate = React.useCallback(() => {
    const newUuids = Array.from({ length: count }, () => generateUUID());
    setUuids(newUuids);
    trackGenerate();
  }, [count, trackGenerate]);

  React.useEffect(() => {
    generate();
  }, [generate]);

  const copyOne = async (uuid: string, index: number) => {
    try {
      await navigator.clipboard.writeText(uuid);
      setCopiedIndex(index);
      trackCopy();
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(uuids.join('\n'));
      toast.success(`Copied ${uuids.length} UUIDs`);
      trackCopy();
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium">Count: {count}</Label>
          </div>
          <Slider
            value={String(count)}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCount(Number(e.target.value))}
            min={1}
            max={100}
            step={1}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1</span>
            <span>100</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={generate} className="flex-1" size="lg">
            <RefreshCw className="h-4 w-4 mr-2" />
            Generate {count} UUID{count > 1 ? 's' : ''}
          </Button>
          {uuids.length > 0 && (
            <Button onClick={copyAll} variant="outline" size="lg">
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
          )}
        </div>
      </div>

      {/* Results */}
      {uuids.length > 0 && (
        <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
          <AnimatePresence mode="popLayout">
            {uuids.map((uuid, i) => (
              <motion.div
                key={uuid}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02, duration: 0.2 }}
                className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs text-muted-foreground w-6 text-right shrink-0">
                    {i + 1}
                  </span>
                  <code className="font-mono text-sm select-all truncate">{uuid}</code>
                </div>
                <button
                  onClick={() => copyOne(uuid, i)}
                  className="shrink-0 p-1.5 rounded-md hover:bg-muted transition-colors"
                  aria-label={`Copy UUID ${i + 1}`}
                >
                  {copiedIndex === i ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
