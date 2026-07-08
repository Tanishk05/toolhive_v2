'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from '@/components/ui/toast';
import { SmoothScrollProvider } from './smooth-scroll';
import { CursorProvider } from './cursor-provider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SessionProvider>
        <SmoothScrollProvider>
          <CursorProvider>
            <Toaster />
            {/* Placeholder for QueryProvider, AnalyticsProvider */}
            {children}
          </CursorProvider>
        </SmoothScrollProvider>
      </SessionProvider>
    </NextThemesProvider>
  );
}
