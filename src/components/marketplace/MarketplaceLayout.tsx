import React from 'react';
import { cn } from '@/utils';

interface MarketplaceLayoutProps {
  hero: React.ReactNode;
  discoveryBar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function MarketplaceLayout({
  hero,
  discoveryBar,
  children,
  className,
}: MarketplaceLayoutProps) {
  return (
    <div
      className={cn('flex flex-col min-h-screen marketplace-layout', className)}
      style={
        {
          '--navbar-height': '80px',
          '--hero-offset': '80px',
          '--section-spacing': '120px',
          '--hero-max-width': '1280px',
          '--content-max-width': '1400px',
        } as React.CSSProperties
      }
    >
      <style suppressHydrationWarning>{`
        @media (max-width: 1024px) {
          .marketplace-layout {
            --navbar-height: 68px !important;
            --hero-offset: 64px !important;
          }
        }
        @media (max-width: 768px) {
          .marketplace-layout {
            --navbar-height: 64px !important;
            --hero-offset: 48px !important;
          }
        }
      `}</style>

      {/* Hero Section (manages its own padding-top) */}
      {hero}

      {/* Discovery Bar (docked below navbar) */}
      {discoveryBar && (
        <div className="sticky z-40 transition-all w-full" style={{ top: 'var(--navbar-height)' }}>
          {discoveryBar}
        </div>
      )}

      {/* Main Content Grid */}
      <main
        className="mx-auto w-full px-4 md:px-6 lg:px-8"
        style={{
          maxWidth: 'var(--content-max-width)',
          paddingTop: '32px',
          paddingBottom: 'var(--section-spacing)',
        }}
      >
        {children}
      </main>
    </div>
  );
}
