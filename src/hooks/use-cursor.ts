'use client';

import { useContext, useEffect } from 'react';
import { CursorContext, CursorType } from '@/providers/cursor-provider';

export function useCursor() {
  const context = useContext(CursorContext);

  if (!context) {
    throw new Error('useCursor must be used within a CursorProvider');
  }

  return context;
}

/**
 * A declarative hook to temporarily override the cursor state while a component is mounted or hovered.
 */
export function useCursorStateOnHover({
  type,
  label,
  icon,
  color,
  isMagnetic,
  size,
}: {
  type?: CursorType;
  label?: string;
  icon?: string;
  color?: string;
  isMagnetic?: boolean;
  size?: number;
}) {
  const { setType, setLabel, setIcon, setColor, setIsMagnetic, setSize, resetCursor } = useCursor();

  const handleMouseEnter = () => {
    if (type !== undefined) setType(type);
    if (label !== undefined) setLabel(label);
    if (icon !== undefined) setIcon(icon);
    if (color !== undefined) setColor(color);
    if (isMagnetic !== undefined) setIsMagnetic(isMagnetic);
    if (size !== undefined) setSize(size);
  };

  const handleMouseLeave = () => {
    resetCursor();
  };

  return {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  };
}
