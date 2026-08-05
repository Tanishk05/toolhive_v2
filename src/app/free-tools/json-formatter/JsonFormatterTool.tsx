'use client';

import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/free-tools/CopyButton';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { Minimize2, Maximize2, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/utils';

export function JsonFormatterTool() {
  const [input, setInput] = React.useState('');
  const [output, setOutput] = React.useState('');
  const [error, setError] = React.useState('');
  const [indent, setIndent] = React.useState(2);
  const { trackGenerate, trackCopy } = useToolAnalytics('json-formatter');

  const format = React.useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setError('');
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indent));
      setError('');
      trackGenerate();
    } catch (e: any) {
      setError(e.message || 'Invalid JSON');
      setOutput('');
    }
  }, [input, indent, trackGenerate]);

  const minify = () => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError('');
      trackGenerate();
    } catch (e: any) {
      setError(e.message || 'Invalid JSON');
    }
  };

  // Auto-format on input change
  React.useEffect(() => {
    const timer = setTimeout(format, 300);
    return () => clearTimeout(timer);
  }, [format]);

  const isValid = input.trim() && !error;

  return (
    <div className="space-y-4">
      {/* Status bar */}
      {input.trim() && (
        <div
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
            isValid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
          )}
        >
          {isValid ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          {isValid ? 'Valid JSON' : error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Input */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-foreground">Input</label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setInput('');
                setOutput('');
                setError('');
              }}
            >
              Clear
            </Button>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"key": "value"}'
            className="min-h-[300px] font-mono text-sm resize-y"
            spellCheck={false}
            aria-label="JSON input"
          />
        </div>

        {/* Output */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-foreground">Output</label>
            <div className="flex items-center gap-2">
              <select
                value={indent}
                onChange={(e) => setIndent(Number(e.target.value))}
                className="text-xs bg-muted rounded-md px-2 py-1 border border-border"
                aria-label="Indentation"
              >
                <option value={2}>2 Spaces</option>
                <option value={4}>4 Spaces</option>
              </select>
              {output && <CopyButton text={output} label="JSON" onCopy={trackCopy} />}
            </div>
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Formatted JSON will appear here..."
            className="min-h-[300px] font-mono text-sm resize-y"
            spellCheck={false}
            aria-label="Formatted JSON output"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={format} className="flex-1" size="lg">
          <Maximize2 className="h-4 w-4 mr-2" />
          Format
        </Button>
        <Button onClick={minify} variant="outline" className="flex-1" size="lg">
          <Minimize2 className="h-4 w-4 mr-2" />
          Minify
        </Button>
      </div>
    </div>
  );
}
