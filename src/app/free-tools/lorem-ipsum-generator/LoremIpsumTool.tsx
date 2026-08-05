'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { CopyButton } from '@/components/free-tools/CopyButton';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { Switch } from '@/components/ui/switch';

const LOREM_WORDS = [
  'lorem',
  'ipsum',
  'dolor',
  'sit',
  'amet',
  'consectetur',
  'adipiscing',
  'elit',
  'sed',
  'do',
  'eiusmod',
  'tempor',
  'incididunt',
  'ut',
  'labore',
  'et',
  'dolore',
  'magna',
  'aliqua',
  'enim',
  'ad',
  'minim',
  'veniam',
  'quis',
  'nostrud',
  'exercitation',
  'ullamco',
  'laboris',
  'nisi',
  'aliquip',
  'ex',
  'ea',
  'commodo',
  'consequat',
  'duis',
  'aute',
  'irure',
  'in',
  'reprehenderit',
  'voluptate',
  'velit',
  'esse',
  'cillum',
  'fugiat',
  'nulla',
  'pariatur',
  'excepteur',
  'sint',
  'occaecat',
  'cupidatat',
  'non',
  'proident',
  'sunt',
  'culpa',
  'qui',
  'officia',
  'deserunt',
  'mollit',
  'anim',
  'id',
  'est',
  'laborum',
  'perspiciatis',
  'unde',
  'omnis',
  'iste',
  'natus',
  'error',
  'voluptatem',
  'accusantium',
  'doloremque',
  'laudantium',
  'totam',
  'rem',
  'aperiam',
  'eaque',
  'ipsa',
  'quae',
  'ab',
  'illo',
  'inventore',
  'veritatis',
  'quasi',
  'architecto',
  'beatae',
  'vitae',
  'dicta',
  'explicabo',
  'nemo',
  'ipsam',
  'voluptas',
  'aspernatur',
  'aut',
  'odit',
  'fugit',
  'consequuntur',
  'magni',
  'dolores',
  'eos',
  'ratione',
  'sequi',
  'nesciunt',
  'neque',
  'porro',
  'quisquam',
  'numquam',
  'corporis',
  'suscipit',
];

const CLASSIC_OPENING = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ';

function randomWord(): string {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
}

function generateSentence(minWords = 6, maxWords = 15): string {
  const length = minWords + Math.floor(Math.random() * (maxWords - minWords + 1));
  const words = Array.from({ length }, randomWord);
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return words.join(' ') + '.';
}

function generateParagraph(): string {
  const sentenceCount = 3 + Math.floor(Math.random() * 5);
  return Array.from({ length: sentenceCount }, () => generateSentence()).join(' ');
}

type OutputType = 'paragraphs' | 'sentences' | 'words';

export function LoremIpsumTool() {
  const [type, setType] = React.useState<OutputType>('paragraphs');
  const [count, setCount] = React.useState(3);
  const [startClassic, setStartClassic] = React.useState(true);
  const [output, setOutput] = React.useState('');
  const { trackGenerate, trackCopy } = useToolAnalytics('lorem-ipsum-generator');

  const generate = React.useCallback(() => {
    let result = '';
    if (type === 'paragraphs') {
      const paragraphs = Array.from({ length: count }, generateParagraph);
      if (startClassic && paragraphs.length > 0) {
        paragraphs[0] = CLASSIC_OPENING + paragraphs[0];
      }
      result = paragraphs.join('\n\n');
    } else if (type === 'sentences') {
      const sentences = Array.from({ length: count }, () => generateSentence());
      if (startClassic && sentences.length > 0) {
        sentences[0] = CLASSIC_OPENING.trim();
      }
      result = sentences.join(' ');
    } else {
      const words = Array.from({ length: count }, randomWord);
      if (startClassic && words.length >= 2) {
        words[0] = 'lorem';
        words[1] = 'ipsum';
      }
      result = words.join(' ');
    }
    setOutput(result);
    trackGenerate();
  }, [type, count, startClassic, trackGenerate]);

  React.useEffect(() => {
    generate();
  }, [generate]);

  const maxCount = type === 'paragraphs' ? 20 : type === 'sentences' ? 50 : 500;

  return (
    <div className="space-y-6">
      {/* Options */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-6">
        {/* Type Selector */}
        <div className="flex items-center gap-2">
          {(['paragraphs', 'sentences', 'words'] as const).map((t) => (
            <Button
              key={t}
              variant={type === t ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setType(t);
                setCount(t === 'paragraphs' ? 3 : t === 'sentences' ? 5 : 50);
              }}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>

        {/* Count */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <Label className="text-sm font-medium">Count: {count}</Label>
          </div>
          <Slider
            value={String(count)}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCount(Number(e.target.value))}
            min={1}
            max={maxCount}
            step={1}
          />
        </div>

        {/* Classic Opening */}
        <div className="flex items-center justify-between">
          <Label htmlFor="classic" className="text-sm cursor-pointer">
            Start with &ldquo;Lorem ipsum dolor sit amet...&rdquo;
          </Label>
          <Switch
            id="classic"
            checked={startClassic}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStartClassic(e.target.checked)}
          />
        </div>

        <Button onClick={generate} className="w-full" size="lg">
          Generate
        </Button>
      </div>

      {/* Output */}
      {output && (
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">Generated Text</span>
            <CopyButton text={output} label="Copy" onCopy={trackCopy} />
          </div>
          <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {output}
          </div>
        </div>
      )}
    </div>
  );
}
