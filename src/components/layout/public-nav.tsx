'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useScroll, useMotionValueEvent, motion, AnimatePresence } from 'framer-motion';
import { Hexagon, Menu, X } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { cn } from '@/utils';

const NAV_LINKS = [
  { name: 'Discover', href: '/discover' },
  { name: 'Ecosystem', href: '/ecosystem' },
  { name: 'Pricing', href: '/pricing' },
];

export function PublicNav() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <>
      <motion.header
        className={cn(
          'fixed z-[100] flex items-center justify-between transition-all duration-700 ease-out left-0 right-0 mx-auto',
          isScrolled
            ? 'top-4 w-[95%] max-w-4xl rounded-[2rem] bg-background/70 backdrop-blur-2xl border border-border/50 shadow-2xl py-3 px-6'
            : 'top-8 w-[95%] max-w-5xl rounded-[2.5rem] bg-background/20 backdrop-blur-md border border-border/20 py-5 px-8'
        )}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
      >
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] group-hover:scale-105 transition-transform">
            <Hexagon size={20} className="fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight hidden sm:block">ToolHive</span>
        </Link>

        <nav className="hidden md:flex items-center justify-center flex-1 mx-8 relative">
          {NAV_LINKS.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  'relative px-5 py-2 text-sm font-semibold transition-colors z-10',
                  isActive
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavPill"
                    className="absolute inset-0 bg-foreground rounded-full -z-10"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {status === 'authenticated' ? (
            <>
              <Link href="/dashboard" className="hidden sm:block">
                <button className="px-5 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
                  Dashboard
                </button>
              </Link>
              <button
                onClick={() => signOut()}
                className="px-5 py-2 rounded-full text-sm font-semibold border border-border/50 hover:bg-muted transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block">
                <button className="px-5 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
                  Log In
                </button>
              </Link>
              <Link href="/register">
                <button className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                  Get Started
                </button>
              </Link>
            </>
          )}

          <button
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-full bg-muted/50 hover:bg-muted transition-colors ml-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20, x: '-50%' }}
            animate={{ opacity: 1, scale: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, scale: 0.95, y: -20, x: '-50%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="fixed top-28 left-1/2 w-[95%] max-w-[400px] bg-background/95 backdrop-blur-3xl border border-border/50 rounded-3xl p-6 flex flex-col gap-4 shadow-2xl z-[90]"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-lg font-bold px-4 py-3 rounded-2xl hover:bg-muted transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}

            <div className="h-px bg-border/50 my-2" />

            {status === 'authenticated' ? (
              <div className="flex flex-col gap-2">
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full bg-muted rounded-full h-12 font-bold">Dashboard</button>
                </Link>
                <button
                  className="w-full border border-border/50 rounded-full h-12 font-bold"
                  onClick={() => signOut()}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full border border-border/50 rounded-full h-12 font-bold">
                    Log In
                  </button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full bg-primary text-primary-foreground rounded-full h-12 font-bold shadow-lg shadow-primary/20">
                    Get Started
                  </button>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
