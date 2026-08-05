'use client';

import * as React from 'react';
import { Share2, Link2, ExternalLink, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { cn } from '@/utils';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';

interface ShareButtonProps {
  toolSlug: string;
  toolName: string;
  className?: string;
}

export function ShareButton({ toolSlug, toolName, className }: ShareButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const { trackShare } = useToolAnalytics(toolSlug);

  const getUrl = () => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/free-tools/${toolSlug}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopied(true);
      toast.success('Link copied to clipboard');
      trackShare();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(`Check out ${toolName} on ToolHive — a free online tool!`);
    const url = encodeURIComponent(getUrl());
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    trackShare();
  };

  const handleShareLinkedIn = () => {
    const url = encodeURIComponent(getUrl());
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
    trackShare();
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${toolName} — Free Tool by ToolHive`,
          text: `Check out ${toolName} on ToolHive`,
          url: getUrl(),
        });
        trackShare();
      } catch {
        // User cancelled share
      }
    }
  };

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('group', className)}
          aria-label="Share tool"
        >
          <Share2 className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopyLink} className="gap-2 cursor-pointer">
          {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Link2 className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy Link'}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleShareTwitter} className="gap-2 cursor-pointer">
          <ExternalLink className="h-4 w-4" />
          Share on X
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleShareLinkedIn} className="gap-2 cursor-pointer">
          <ExternalLink className="h-4 w-4" />
          Share on LinkedIn
        </DropdownMenuItem>
        {supportsNativeShare && (
          <DropdownMenuItem onClick={handleNativeShare} className="gap-2 cursor-pointer">
            <Share2 className="h-4 w-4" />
            More options...
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
