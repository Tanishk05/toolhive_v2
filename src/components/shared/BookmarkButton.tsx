'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toggleBookmarkAction } from '@/app/actions/interaction';
import { toast } from 'sonner';
import { cn } from '@/utils';

interface BookmarkButtonProps {
  targetId: string;
  targetType: 'Tool' | 'Workflow' | 'Blog' | 'Collection';
  initialBookmarked?: boolean;
  bookmarkCount?: number;
  showCount?: boolean;
  className?: string;
}

export function BookmarkButton({
  targetId,
  targetType,
  initialBookmarked = false,
  bookmarkCount = 0,
  showCount = false,
  className,
}: BookmarkButtonProps) {
  const [isOptimisticBookmarked, setIsOptimisticBookmarked] = React.useOptimistic(
    initialBookmarked,
    (state, newBookmarked: boolean) => newBookmarked
  );

  const [optimisticCount, setOptimisticCount] = React.useOptimistic(
    bookmarkCount,
    (state, change: number) => Math.max(0, state + change)
  );

  const [isPending, startTransition] = React.useTransition();
  const [showParticles, setShowParticles] = React.useState(false);

  const handleToggle = () => {
    startTransition(async () => {
      // Optimistic update
      const newBookmarkedState = !isOptimisticBookmarked;
      setIsOptimisticBookmarked(newBookmarkedState);
      setOptimisticCount(newBookmarkedState ? 1 : -1);

      if (newBookmarkedState) {
        setShowParticles(true);
        setTimeout(() => setShowParticles(false), 1000);
      }

      // Server action
      const result = await toggleBookmarkAction(targetId, targetType);

      if (result.error) {
        toast.error(result.error);
        setIsOptimisticBookmarked(isOptimisticBookmarked); // Revert
        setOptimisticCount(isOptimisticBookmarked ? 1 : -1); // Revert
      } else {
        toast.success(result.bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks');
      }
    });
  };

  return (
    <Button
      asChild
      variant="ghost"
      size={showCount ? 'default' : 'icon'}
      className={cn('relative', className)}
      disabled={isPending}
    >
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.85 }}
        onClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          handleToggle();
        }}
      >
        <motion.div
          animate={isOptimisticBookmarked ? { scale: [1, 1.4, 1] } : { scale: 1 }}
          transition={{ duration: 0.4, type: 'spring', bounce: 0.6 }}
          className="flex items-center relative z-10"
        >
          <Bookmark
            className={`h-5 w-5 transition-all duration-300 ${isOptimisticBookmarked ? 'fill-primary text-primary drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]' : 'text-muted-foreground'}`}
          />
        </motion.div>
        {showCount && <span className="ml-2 text-sm font-semibold">{optimisticCount}</span>}

        {/* Floating Particles */}
        <AnimatePresence>
          {showParticles && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {[...Array(6)].map((_, i) => {
                const angle = (i * 60 * Math.PI) / 180;
                const distance = 25;
                const tx = Math.cos(angle) * distance;
                const ty = Math.sin(angle) * distance;
                return (
                  <motion.div
                    key={i}
                    className="absolute"
                    initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                    animate={{
                      opacity: 0,
                      scale: 0.5 + ((i * 17) % 50) / 100,
                      x: tx,
                      y: ty - 10,
                    }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  >
                    <div className="h-1.5 w-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </motion.button>
    </Button>
  );
}
