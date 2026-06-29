'use client';

import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { VARIANTS } from '@/lib/motion';
import React from 'react';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      variants={VARIANTS.fade}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex flex-col flex-1 min-h-screen"
    >
      {children}
    </motion.div>
  );
}
