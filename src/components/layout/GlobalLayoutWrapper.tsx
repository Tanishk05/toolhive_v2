'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { PublicNav } from './public-nav';
import { Footer } from './footer';

export function GlobalLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Define routes that should NOT have the global navbar and footer
  const isExcluded =
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/register') ||
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/studio');

  return (
    <>
      {!isExcluded && <PublicNav />}
      <main className="flex-1 flex flex-col min-h-screen">{children}</main>
      {!isExcluded && <Footer />}
    </>
  );
}
