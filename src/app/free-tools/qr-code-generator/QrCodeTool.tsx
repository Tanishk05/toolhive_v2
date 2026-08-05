'use client';

import * as React from 'react';
import QRCode from 'qrcode';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

const ERROR_LEVELS: { value: 'L' | 'M' | 'Q' | 'H'; label: string; recovery: string }[] = [
  { value: 'L', label: 'Low', recovery: '~7%' },
  { value: 'M', label: 'Medium', recovery: '~15%' },
  { value: 'Q', label: 'Quartile', recovery: '~25%' },
  { value: 'H', label: 'High', recovery: '~30%' },
];

export function QrCodeTool() {
  const [text, setText] = React.useState('https://toolhive.com');
  const [size, setSize] = React.useState(256);
  const [errorLevel, setErrorLevel] = React.useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [dataUrl, setDataUrl] = React.useState('');
  const { trackGenerate, trackCopy } = useToolAnalytics('qr-code-generator');

  React.useEffect(() => {
    if (!text.trim()) {
      setDataUrl('');
      return;
    }

    const generate = async () => {
      try {
        const url = await QRCode.toDataURL(text, {
          width: size,
          margin: 2,
          errorCorrectionLevel: errorLevel,
          color: { dark: '#000000', light: '#ffffff' },
        });
        setDataUrl(url);
        trackGenerate();
      } catch {
        setDataUrl('');
      }
    };

    const timer = setTimeout(generate, 200);
    return () => clearTimeout(timer);
  }, [text, size, errorLevel, trackGenerate]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `qr-code-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    trackCopy();
    toast.success('QR code downloaded');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div>
              <Label htmlFor="qr-text" className="text-sm font-medium mb-2 block">
                Text or URL
              </Label>
              <Input
                id="qr-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text or URL..."
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label className="text-sm font-medium">
                  Size: {size}×{size}px
                </Label>
              </div>
              <Slider
                value={String(size)}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSize(Number(e.target.value))
                }
                min={128}
                max={512}
                step={32}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>128px</span>
                <span>512px</span>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">Error Correction</Label>
              <div className="grid grid-cols-4 gap-2">
                {ERROR_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setErrorLevel(level.value)}
                    className={`p-2 rounded-lg border text-center transition-all text-xs ${
                      errorLevel === level.value
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-border bg-card text-muted-foreground hover:border-foreground/30'
                    }`}
                  >
                    <div className="font-semibold">{level.value}</div>
                    <div className="text-[10px] mt-0.5">{level.recovery}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="rounded-xl border border-border bg-card p-6 flex flex-col items-center justify-center min-h-[350px]">
          {dataUrl ? (
            <>
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <img
                  src={dataUrl}
                  alt="Generated QR Code"
                  width={size}
                  height={size}
                  className="max-w-full h-auto"
                />
              </div>
              <Button onClick={handleDownload} className="mt-6" size="lg">
                <Download className="h-4 w-4 mr-2" />
                Download PNG
              </Button>
            </>
          ) : (
            <div className="text-center text-muted-foreground">
              <div className="text-4xl mb-3">📱</div>
              <p className="text-sm">Enter text or URL to generate a QR code</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
