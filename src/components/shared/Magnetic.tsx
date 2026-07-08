'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface MagneticProps {
  children: React.ReactElement;
  intensity?: number;
  disabled?: boolean;
}

export function Magnetic({ children, intensity = 0.5, disabled = false }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled || !ref.current) return;

    // Check for touch device, don't apply magnetic effect on touch
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const handleMouse = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { height, width, left, top } = ref.current!.getBoundingClientRect();

      const middleX = clientX - (left + width / 2);
      const middleY = clientY - (top + height / 2);

      setPosition({ x: middleX * intensity, y: middleY * intensity });
    };

    const reset = () => {
      setPosition({ x: 0, y: 0 });
    };

    const element = ref.current;
    element.addEventListener('mousemove', handleMouse);
    element.addEventListener('mouseleave', reset);

    return () => {
      element.removeEventListener('mousemove', handleMouse);
      element.removeEventListener('mouseleave', reset);
    };
  }, [intensity, disabled]);

  return (
    <motion.div
      ref={ref}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 350, damping: 15, mass: 0.1 }}
      className="inline-block w-fit"
    >
      {children}
    </motion.div>
  );
}
