'use client';

import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/free-tools/CopyButton';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { ArrowRightLeft } from 'lucide-react';
import { cn } from '@/utils';

export function Base64Tool() {
  const [mode, setMode] = React.useState<'encode' | 'decode'>('encode');
  const [input, setInput] = React.useState('');
  const [output, setOutput] = React.useState('');
  const [error, setError] = React.useState('');
  const { trackGenerate, trackCopy } = useToolAnalytics('base64-encoder-decoder');

  React.useEffect(() => {
    if (!input.trim()) {
      setOutput('');
      setError('');
      return;
    }
    try {
      if (mode === 'encode') {
        // Handle UTF-8 encoding properly
        const encoded = btoa(unescape(encodeURIComponent(input)));
        setOutput(encoded);
      } else {
        const decoded = decodeURIComponent(escape(atob(input.trim())));
        setOutput(decoded);
      }
      setError('');
      trackGenerate();
    } catch {
      setError(mode === 'decode' ? 'Invalid Base64 string' : 'Unable to encode input');
      setOutput('');
    }
  }, [input, mode, trackGenerate]);

  const toggleMode = () => {
    setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
    setInput(output);
    setOutput('');
    setError('');
  };

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex items-center justify-center gap-4">
        <Button
          variant={mode === 'encode' ? 'default' : 'outline'}
          onClick={() => {
            setMode('encode');
            setInput('');
            setOutput('');
            setError('');
          }}
          size="sm"
        >
          Encode
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleMode} aria-label="Swap input and output">
          <ArrowRightLeft className="h-4 w-4" />
        </Button>
        <Button
          variant={mode === 'decode' ? 'default' : 'outline'}
          onClick={() => {
            setMode('decode');
            setInput('');
            setOutput('');
            setError('');
          }}
          size="sm"
        >
          Decode
        </Button>
      </div>

      {error && (
        <div className="px-4 py-2 rounded-lg bg-red-500/10 text-red-500 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <label className="text-sm font-medium text-foreground mb-2 block">
            {mode === 'encode' ? 'Plain Text' : 'Base64 String'}
          </label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 string to decode...'
            }
            className="min-h-[200px] font-mono text-sm resize-y"
            spellCheck={false}
            aria-label={mode === 'encode' ? 'Text to encode' : 'Base64 to decode'}
          />
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-foreground">
              {mode === 'encode' ? 'Base64 Output' : 'Decoded Text'}
            </label>
            {output && <CopyButton text={output} label="Result" onCopy={trackCopy} />}
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Result will appear here..."
            className="min-h-[200px] font-mono text-sm resize-y"
            spellCheck={false}
            aria-label="Output"
          />
        </div>
      </div>
    </div>
  );
}
