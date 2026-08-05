'use client';

import * as React from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { useTheme } from 'next-themes';
import { Icon } from '@/components/ui/icon';

export function FloatingDock() {
  const { theme, setTheme } = useTheme();
  const { scrollYProgress, scrollY } = useScroll();
  const [showBackToTop, setShowBackToTop] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);
  const lastScrollY = React.useRef(0);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Show back to top and handle intelligent auto-hide
  useMotionValueEvent(scrollY, 'change', (latest) => {
    setShowBackToTop(latest > 300);

    // Auto-hide logic: Hide when scrolling down, show when scrolling up
    const direction = latest - lastScrollY.current;
    if (latest < 100) {
      setIsVisible(true); // Always show at top
    } else if (direction > 10 && isVisible) {
      setIsVisible(false); // Scrolling down
    } else if (direction < -10 && !isVisible) {
      setIsVisible(true); // Scrolling up
    }

    lastScrollY.current = latest;
  });

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 items-center"
        >
          <AnimatePresence>
            {showBackToTop && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleScrollToTop}
                className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-background/80 backdrop-blur-xl border border-border shadow-xl overflow-hidden"
              >
                {/* Scroll Progress Ring */}
                <svg className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none">
                  <circle
                    cx="24"
                    cy="24"
                    r="22"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    className="text-muted/20"
                  />
                  <motion.circle
                    cx="24"
                    cy="24"
                    r="22"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    className="text-primary"
                    style={{ pathLength: scrollYProgress }}
                    strokeDasharray="138"
                  />
                </svg>
                <Icon
                  name="ArrowUp"
                  size={18}
                  className="text-foreground transition-transform group-hover:-translate-y-1"
                />
              </motion.button>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-2 p-1.5 rounded-full bg-background/60 backdrop-blur-2xl border border-border shadow-2xl">
            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
              whileTap={{ scale: 0.9 }}
              onClick={openSearch}
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors"
              title="Search (Cmd+K)"
            >
              <Icon name="Search" size={20} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
              whileTap={{ scale: 0.9 }}
              onClick={() => (window.location.href = '/free-tools')}
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors"
              title="Free Tools"
            >
              <Icon name="Wrench" size={20} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors"
              title="Toggle Theme"
            >
              {!mounted ? (
                <div className="h-5 w-5" /> // Placeholder to prevent layout shift
              ) : (
                <AnimatePresence mode="wait">
                  {theme === 'dark' ? (
                    <motion.div
                      key="sun"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Icon name="Sun" size={20} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="moon"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Icon name="Moon" size={20} />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
