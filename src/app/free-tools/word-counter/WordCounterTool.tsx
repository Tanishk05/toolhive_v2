'use client';

import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/utils';
import { FileText, Clock, Type, AlignLeft, Hash, MessageSquare } from 'lucide-react';

interface Stats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTime: string;
  speakingTime: string;
}

function calculateStats(text: string): Stats {
  if (!text.trim()) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingTime: '0 sec',
      speakingTime: '0 sec',
    };
  }

  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length || 1;

  const readingMinutes = words / 200;
  const speakingMinutes = words / 130;

  const formatTime = (minutes: number) => {
    if (minutes < 1) return `${Math.ceil(minutes * 60)} sec`;
    if (minutes < 60) return `${Math.round(minutes)} min`;
    const hrs = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hrs}h ${mins}m`;
  };

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTime: formatTime(readingMinutes),
    speakingTime: formatTime(speakingMinutes),
  };
}

const STAT_CARDS = [
  { key: 'words' as const, label: 'Words', icon: Type, color: 'text-blue-500 bg-blue-500/10' },
  {
    key: 'characters' as const,
    label: 'Characters',
    icon: Hash,
    color: 'text-emerald-500 bg-emerald-500/10',
  },
  {
    key: 'charactersNoSpaces' as const,
    label: 'No Spaces',
    icon: Hash,
    color: 'text-violet-500 bg-violet-500/10',
  },
  {
    key: 'sentences' as const,
    label: 'Sentences',
    icon: MessageSquare,
    color: 'text-amber-500 bg-amber-500/10',
  },
  {
    key: 'paragraphs' as const,
    label: 'Paragraphs',
    icon: AlignLeft,
    color: 'text-rose-500 bg-rose-500/10',
  },
  {
    key: 'readingTime' as const,
    label: 'Reading Time',
    icon: Clock,
    color: 'text-cyan-500 bg-cyan-500/10',
  },
];

export function WordCounterTool() {
  const [text, setText] = React.useState('');
  const stats = calculateStats(text);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const [textColor, bgColor] = card.color.split(' ');
          const value = stats[card.key];
          return (
            <div key={card.key} className="rounded-xl border border-border bg-card p-4 text-center">
              <div
                className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2',
                  bgColor
                )}
              >
                <Icon className={cn('h-4 w-4', textColor)} />
              </div>
              <div className="text-2xl font-bold text-foreground">{value}</div>
              <div className="text-xs text-muted-foreground mt-1">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Speaking Time */}
      <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
        <span>
          📖 Reading: <strong className="text-foreground">{stats.readingTime}</strong>
        </span>
        <span>
          🎤 Speaking: <strong className="text-foreground">{stats.speakingTime}</strong>
        </span>
      </div>

      {/* Text Input */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Your Text
          </label>
          {text && (
            <button
              onClick={() => setText('')}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear
            </button>
          )}
        </div>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your text here..."
          className="min-h-[250px] text-base resize-y"
          aria-label="Text to count"
        />
      </div>
    </div>
  );
}
