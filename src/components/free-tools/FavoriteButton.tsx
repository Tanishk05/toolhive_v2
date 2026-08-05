'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { cn } from '@/utils';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';

interface FavoriteButtonProps {
  toolSlug: string;
  initialFavorited?: boolean;
  className?: string;
  showLabel?: boolean;
}

export function FavoriteButton({
  toolSlug,
  initialFavorited = false,
  className,
  showLabel = false,
}: FavoriteButtonProps) {
  const { data: session } = useSession();
  const [isFavorited, setIsFavorited] = React.useState(initialFavorited);
  const [isPending, setIsPending] = React.useState(false);
  const [showParticles, setShowParticles] = React.useState(false);
  const { trackFavorite } = useToolAnalytics(toolSlug);

  // Sync with prop changes (e.g., when data is refetched)
  React.useEffect(() => {
    setIsFavorited(initialFavorited);
  }, [initialFavorited]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      toast.error('Please sign in to favorite tools', {
        action: {
          label: 'Sign In',
          onClick: () => {
            window.location.href = '/login';
          },
        },
      });
      return;
    }

    setIsPending(true);
    const newState = !isFavorited;

    // Optimistic update
    setIsFavorited(newState);
    if (newState) {
      setShowParticles(true);
      setTimeout(() => setShowParticles(false), 800);
    }

    try {
      const res = await fetch('/api/free-tools/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolSlug }),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsFavorited(!newState); // Revert
        toast.error(data.error || 'Failed to update favorite');
      } else {
        toast.success(data.favorited ? 'Added to favorites' : 'Removed from favorites');
        trackFavorite(data.favorited);
      }
    } catch {
      setIsFavorited(!newState); // Revert
      toast.error('Something went wrong');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size={showLabel ? 'sm' : 'icon'}
      className={cn('relative group', className)}
      disabled={isPending}
      onClick={handleToggle}
      aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
    >
      <motion.div
        animate={isFavorited ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ duration: 0.35, type: 'spring', bounce: 0.5 }}
        className="flex items-center gap-2"
      >
        <Heart
          className={cn(
            'h-5 w-5 transition-all duration-300',
            isFavorited
              ? 'fill-rose-500 text-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.5)]'
              : 'text-muted-foreground group-hover:text-rose-400'
          )}
        />
        {showLabel && (
          <span className="text-sm font-medium">{isFavorited ? 'Favorited' : 'Favorite'}</span>
        )}
      </motion.div>

      {/* Burst particles */}
      <AnimatePresence>
        {showParticles && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {[...Array(8)].map((_, i) => {
              const angle = (i * 45 * Math.PI) / 180;
              const distance = 20 + (i % 3) * 5;
              return (
                <motion.div
                  key={i}
                  className="absolute"
                  initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: 0,
                    scale: 0.4 + (i % 3) * 0.2,
                    x: Math.cos(angle) * distance,
                    y: Math.sin(angle) * distance,
                  }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  <div className="h-1 w-1 rounded-full bg-rose-500" />
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </Button>
  );
}
