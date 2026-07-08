'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useCursor } from '@/hooks/use-cursor';
import * as LucideIcons from 'lucide-react';

const routeColors: Record<string, string> = {
  '/marketplace': 'rgba(59, 130, 246, 0.5)', // Blue
  '/agents': 'rgba(168, 85, 247, 0.5)', // Purple
  '/mcp': 'rgba(245, 158, 11, 0.5)', // Amber
  '/models': 'rgba(99, 102, 241, 0.5)', // Indigo
  '/prompts': 'rgba(16, 185, 129, 0.5)', // Emerald
  '/workflows': 'rgba(6, 182, 212, 0.5)', // Cyan
  '/research': 'rgba(244, 63, 94, 0.5)', // Rose
  '/community': 'rgba(20, 184, 166, 0.5)', // Teal
  '/enterprise': 'rgba(100, 116, 139, 0.5)', // Slate
};

export function Cursor() {
  const { state } = useCursor();
  const pathname = usePathname();

  const [isVisible, setIsVisible] = useState(false);
  const [isTouchOrReduced, setIsTouchOrReduced] = useState(true);
  const [isClicking, setIsClicking] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Smooth out the raw mouse coordinates
  const springConfig = { damping: 25, stiffness: 300, mass: 0.5 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    // Graceful fallback for touch devices & reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (isFinePointer && !prefersReducedMotion) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsTouchOrReduced(false);
    }
  }, []);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible && !isTouchOrReduced) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => {
      if (!isTouchOrReduced) setIsVisible(true);
    };
    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', moveCursor);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [cursorX, cursorY, isTouchOrReduced, isVisible]);

  // Determine base accent color from route
  const baseColor = useMemo(() => {
    const rootPath = `/${pathname?.split('/')[1] || ''}`;
    return routeColors[rootPath] || 'rgba(148, 163, 184, 0.3)'; // Default muted glow
  }, [pathname]);

  if (isTouchOrReduced) return null;

  // Resolve dynamic icon
  const IconComponent = state.icon ? (LucideIcons as any)[state.icon] : null;

  // Calculate dynamic size
  let currentSize = state.size || 16;
  if (state.type === 'button') currentSize = 24;
  if (state.type === 'card' || state.type === 'search') currentSize = 48;
  if (state.type === 'link') currentSize = 12;

  if (isClicking) currentSize *= 0.8; // Click ripple effect scale down

  const dynamicColor = state.color || baseColor;

  return (
    <motion.div
      className="pointer-events-none fixed top-0 left-0 z-[99999] flex items-center justify-center rounded-full mix-blend-difference backdrop-blur-[2px]"
      style={{
        x: cursorXSpring,
        y: cursorYSpring,
        width: currentSize,
        height: currentSize,
        translateX: '-50%',
        translateY: '-50%',
        backgroundColor: state.type === 'default' ? 'transparent' : dynamicColor,
        border: `1px solid ${dynamicColor}`,
        boxShadow: state.type !== 'default' ? `0 0 20px ${dynamicColor}` : 'none',
        opacity: isVisible && state.type !== 'disabled' ? 1 : 0,
      }}
      animate={{
        scale: isClicking ? 0.9 : 1,
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <AnimatePresence>
        {(state.icon || state.label) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute flex flex-col items-center justify-center gap-1 text-white"
          >
            {IconComponent && <IconComponent size={14} strokeWidth={2} />}
            {state.label && (
              <span className="whitespace-nowrap text-[10px] font-medium tracking-wide">
                {state.label}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
