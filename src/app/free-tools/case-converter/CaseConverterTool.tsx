'use client';

import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { CopyButton } from '@/components/free-tools/CopyButton';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { cn } from '@/utils';

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase → camel Case
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2') // HTMLParser → HTML Parser
    .replace(/[_\-./]/g, ' ') // separators to spaces
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const CONVERSIONS: { label: string; example: string; convert: (text: string) => string }[] = [
  {
    label: 'UPPERCASE',
    example: 'HELLO WORLD',
    convert: (t) => t.toUpperCase(),
  },
  {
    label: 'lowercase',
    example: 'hello world',
    convert: (t) => t.toLowerCase(),
  },
  {
    label: 'Title Case',
    example: 'Hello World',
    convert: (t) =>
      splitWords(t)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' '),
  },
  {
    label: 'Sentence case',
    example: 'Hello world',
    convert: (t) => {
      const words = splitWords(t).map((w) => w.toLowerCase());
      if (words.length > 0) words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
      return words.join(' ');
    },
  },
  {
    label: 'camelCase',
    example: 'helloWorld',
    convert: (t) => {
      const words = splitWords(t);
      return words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    },
  },
  {
    label: 'PascalCase',
    example: 'HelloWorld',
    convert: (t) =>
      splitWords(t)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(''),
  },
  {
    label: 'snake_case',
    example: 'hello_world',
    convert: (t) =>
      splitWords(t)
        .map((w) => w.toLowerCase())
        .join('_'),
  },
  {
    label: 'kebab-case',
    example: 'hello-world',
    convert: (t) =>
      splitWords(t)
        .map((w) => w.toLowerCase())
        .join('-'),
  },
  {
    label: 'CONSTANT_CASE',
    example: 'HELLO_WORLD',
    convert: (t) =>
      splitWords(t)
        .map((w) => w.toUpperCase())
        .join('_'),
  },
  {
    label: 'dot.case',
    example: 'hello.world',
    convert: (t) =>
      splitWords(t)
        .map((w) => w.toLowerCase())
        .join('.'),
  },
];

export function CaseConverterTool() {
  const [input, setInput] = React.useState('');
  const { trackGenerate, trackCopy } = useToolAnalytics('case-converter');

  const hasInput = input.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-foreground">Input Text</label>
          {hasInput && (
            <button
              onClick={() => setInput('')}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear
            </button>
          )}
        </div>
        <Textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (e.target.value.trim()) trackGenerate();
          }}
          placeholder="Enter text to convert (e.g., hello world, myVariableName, some-kebab-text)"
          className="min-h-[100px] text-sm resize-y"
          aria-label="Text to convert"
        />
      </div>

      {/* Results Grid */}
      {hasInput && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CONVERSIONS.map((conv) => {
            const result = conv.convert(input);
            return (
              <div
                key={conv.label}
                className="rounded-xl border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {conv.label}
                  </span>
                  <CopyButton text={result} onCopy={trackCopy} />
                </div>
                <code className="block text-sm font-mono text-foreground break-all select-all">
                  {result}
                </code>
              </div>
            );
          })}
        </div>
      )}

      {/* Placeholder */}
      {!hasInput && (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
          <p className="text-muted-foreground text-sm">
            Type or paste text above to see all 10 case conversions
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {CONVERSIONS.slice(0, 5).map((c) => (
              <span
                key={c.label}
                className="text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground"
              >
                {c.example}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
