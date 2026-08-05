'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Copy, Check, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/utils';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';

function generatePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}): string {
  let chars = '';
  if (options.uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (options.lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (options.numbers) chars += '0123456789';
  if (options.symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
  if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz';

  const array = new Uint32Array(options.length);
  crypto.getRandomValues(array);
  return Array.from(array, (x) => chars[x % chars.length]).join('');
}

function getStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 3) return { score, label: 'Fair', color: 'bg-orange-500' };
  if (score <= 4) return { score, label: 'Good', color: 'bg-yellow-500' };
  if (score <= 5) return { score, label: 'Strong', color: 'bg-emerald-500' };
  return { score, label: 'Very Strong', color: 'bg-emerald-400' };
}

export function PasswordGeneratorTool() {
  const [length, setLength] = React.useState(16);
  const [uppercase, setUppercase] = React.useState(true);
  const [lowercase, setLowercase] = React.useState(true);
  const [numbers, setNumbers] = React.useState(true);
  const [symbols, setSymbols] = React.useState(true);
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(true);
  const [copied, setCopied] = React.useState(false);
  const { trackGenerate, trackCopy } = useToolAnalytics('password-generator');

  const generate = React.useCallback(() => {
    const pw = generatePassword({ length, uppercase, lowercase, numbers, symbols });
    setPassword(pw);
    setCopied(false);
    trackGenerate();
  }, [length, uppercase, lowercase, numbers, symbols, trackGenerate]);

  // Generate on mount and option changes
  React.useEffect(() => {
    generate();
  }, [generate]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast.success('Password copied to clipboard');
      trackCopy();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const strength = getStrength(password);

  return (
    <div className="space-y-6">
      {/* Password Display */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <code
              className={cn(
                'block text-lg sm:text-xl font-mono break-all select-all',
                showPassword ? '' : 'blur-sm hover:blur-none transition-all duration-200'
              )}
            >
              {password || 'Click generate'}
            </code>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy password">
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={generate}
              aria-label="Generate new password"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Strength Meter */}
        {password && (
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Strength</span>
              <span className="font-medium">{strength.label}</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                className={cn('h-full rounded-full', strength.color)}
                initial={{ width: 0 }}
                animate={{ width: `${(strength.score / 6) * 100}%` }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium">Length: {length}</Label>
          </div>
          <Slider
            value={String(length)}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLength(Number(e.target.value))}
            min={4}
            max={128}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>4</span>
            <span>128</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { id: 'uppercase', label: 'Uppercase (A-Z)', checked: uppercase, setter: setUppercase },
            { id: 'lowercase', label: 'Lowercase (a-z)', checked: lowercase, setter: setLowercase },
            { id: 'numbers', label: 'Numbers (0-9)', checked: numbers, setter: setNumbers },
            { id: 'symbols', label: 'Symbols (!@#$)', checked: symbols, setter: setSymbols },
          ].map((opt) => (
            <div
              key={opt.id}
              className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/50"
            >
              <Label htmlFor={opt.id} className="text-sm cursor-pointer">
                {opt.label}
              </Label>
              <Switch
                id={opt.id}
                checked={opt.checked}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => opt.setter(e.target.checked)}
              />
            </div>
          ))}
        </div>

        <Button onClick={generate} className="w-full" size="lg">
          <RefreshCw className="h-4 w-4 mr-2" />
          Generate Password
        </Button>
      </div>
    </div>
  );
}
