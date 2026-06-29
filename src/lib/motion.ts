import type { Variants } from 'framer-motion';

export const ANIMATION_EASING = [0.22, 1, 0.36, 1] as const;

export const TRANSITIONS = {
  fast: { duration: 0.2, ease: ANIMATION_EASING },
  medium: { duration: 0.4, ease: ANIMATION_EASING },
  slow: { duration: 0.6, ease: ANIMATION_EASING },
  spring: { type: 'spring' as const, stiffness: 300, damping: 20 },
  springBounce: { type: 'spring' as const, stiffness: 400, damping: 10 },
};

export const VARIANTS: Record<string, Variants> = {
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: TRANSITIONS.medium },
    exit: { opacity: 0, transition: TRANSITIONS.fast },
  },
  slideUp: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: TRANSITIONS.spring },
    exit: { opacity: 0, y: -20, transition: TRANSITIONS.fast },
  },
  slideDown: {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: TRANSITIONS.spring },
    exit: { opacity: 0, y: 20, transition: TRANSITIONS.fast },
  },
  slideLeft: {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: TRANSITIONS.spring },
    exit: { opacity: 0, x: -20, transition: TRANSITIONS.fast },
  },
  slideRight: {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: TRANSITIONS.spring },
    exit: { opacity: 0, x: 20, transition: TRANSITIONS.fast },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: TRANSITIONS.spring },
    exit: { opacity: 0, scale: 0.95, transition: TRANSITIONS.fast },
  },
  scaleBounce: {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: TRANSITIONS.springBounce },
    exit: { opacity: 0, scale: 0.8, transition: TRANSITIONS.fast },
  },
  blur: {
    hidden: { opacity: 0, filter: 'blur(10px)' },
    visible: { opacity: 1, filter: 'blur(0px)', transition: TRANSITIONS.medium },
    exit: { opacity: 0, filter: 'blur(10px)', transition: TRANSITIONS.fast },
  },
};

export const HOVER_VARIANTS = {
  scale: { scale: 1.02, transition: TRANSITIONS.spring },
  scaleDown: { scale: 0.98, transition: TRANSITIONS.spring },
  lift: { y: -4, transition: TRANSITIONS.spring },
  glow: {
    boxShadow: '0 0 20px rgba(255,255,255,0.2)',
    transition: TRANSITIONS.fast,
  },
};

export const TAP_VARIANTS = {
  scale: { scale: 0.95, transition: TRANSITIONS.fast },
  press: { scale: 0.98, transition: TRANSITIONS.fast },
};
