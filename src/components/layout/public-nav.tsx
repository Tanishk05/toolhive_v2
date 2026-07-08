'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useScroll, useMotionValueEvent, motion, AnimatePresence } from 'framer-motion';
import { Hexagon, Menu, X, ChevronDown } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { cn } from '@/utils';
import { Icon } from '@/components/ui/icon';

const MEGA_MENU = {
  Marketplace: [
    { name: 'AI Tools', href: '/tools', icon: 'Wrench', desc: 'Discover 10,000+ AI applications' },
    { name: 'Agents', href: '/agents', icon: 'Bot', desc: 'Autonomous AI agents for any task' },
    {
      name: 'MCP Servers',
      href: '/mcp',
      icon: 'Server',
      desc: 'Model Context Protocol integrations',
    },
    { name: 'Models', href: '/models', icon: 'Cpu', desc: 'Compare and benchmark AI models' },
  ],
  Platform: [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: 'LayoutDashboard',
      desc: 'Your personalized command center',
    },
    {
      name: 'Organizations',
      href: '/organizations',
      icon: 'Building2',
      desc: 'Manage your team and billing',
    },
    {
      name: 'Collections',
      href: '/collections',
      icon: 'Library',
      desc: 'Curate your favorite tools',
    },
  ],
  Resources: [
    {
      name: 'Observatory',
      href: '/observatory',
      icon: 'Telescope',
      desc: 'Latest AI news and trends',
    },
    {
      name: 'Research',
      href: '/research',
      icon: 'FlaskConical',
      desc: 'Academic papers and analysis',
    },
    { name: 'Community', href: '/community', icon: 'Users', desc: 'Join the conversation' },
    { name: 'Documentation', href: '/docs', icon: 'BookOpen', desc: 'API and SDK references' },
  ],
};

const DIRECT_LINKS = [
  { name: 'Enterprise', href: '/enterprise' },
  { name: 'Pricing', href: '/pricing' },
];

export function PublicNav() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [hoveredMenu, setHoveredMenu] = React.useState<string | null>(null);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 50);
  });

  const handleMouseEnter = (menu: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoveredMenu(menu);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setHoveredMenu(null);
    }, 150);
  };

  return (
    <>
      <motion.header
        className={cn(
          'fixed z-[100] flex items-center justify-between transition-all duration-700 ease-out left-0 right-0 mx-auto',
          isScrolled
            ? 'top-4 w-[95%] max-w-6xl rounded-[2rem] bg-background/70 backdrop-blur-2xl border border-border/50 shadow-2xl py-3 px-6'
            : 'top-8 w-[95%] max-w-7xl rounded-[2.5rem] bg-background/20 backdrop-blur-md border border-border/20 py-4 px-8'
        )}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
      >
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] group-hover:scale-105 transition-transform">
            <Hexagon size={20} className="fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight hidden lg:block">ToolHive</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center justify-center flex-1 mx-4"
          onMouseLeave={handleMouseLeave}
        >
          {Object.keys(MEGA_MENU).map((menu) => (
            <div key={menu} className="relative" onMouseEnter={() => handleMouseEnter(menu)}>
              <button
                className={cn(
                  'flex items-center gap-1 px-4 py-2 text-sm font-semibold transition-colors rounded-full',
                  hoveredMenu === menu
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {menu}
                <ChevronDown
                  size={14}
                  className={cn('transition-transform', hoveredMenu === menu ? 'rotate-180' : '')}
                />
              </button>

              <AnimatePresence>
                {hoveredMenu === menu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[400px] bg-card/95 backdrop-blur-xl border border-border/50 shadow-2xl rounded-2xl p-4 overflow-hidden"
                  >
                    <div className="grid grid-cols-1 gap-1">
                      {(MEGA_MENU as any)[menu].map((item: any) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="flex items-start gap-4 p-3 rounded-xl hover:bg-muted/80 transition-colors group"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background border border-border/50 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
                            <Icon name={item.icon as any} size={20} />
                          </div>
                          <div>
                            <div className="font-bold text-foreground mb-0.5">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.desc}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          {DIRECT_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                'px-4 py-2 text-sm font-semibold transition-colors rounded-full text-muted-foreground hover:text-foreground'
              )}
            >
              {link.name}
            </Link>
          ))}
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
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[90] bg-background/95 backdrop-blur-3xl pt-32 px-6 overflow-y-auto pb-24"
          >
            <div className="flex flex-col gap-8 max-w-md mx-auto">
              {Object.entries(MEGA_MENU).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 px-2">
                    {category}
                  </h3>
                  <div className="flex flex-col gap-1">
                    {(items as any[]).map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        className="flex items-center gap-4 p-3 rounded-2xl hover:bg-muted transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card border border-border/50">
                          <Icon name={item.icon as any} size={20} className="text-foreground" />
                        </div>
                        <div className="font-bold text-lg">{item.name}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <div className="h-px bg-border/50 my-2" />

              <div className="flex flex-col gap-2">
                {DIRECT_LINKS.map((link) => (
                  <Link key={link.name} href={link.href} onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full border border-transparent hover:border-border/50 rounded-full h-14 font-bold text-lg transition-colors">
                      {link.name}
                    </button>
                  </Link>
                ))}
              </div>

              {status === 'authenticated' ? (
                <div className="flex flex-col gap-2 mt-4">
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full bg-muted rounded-full h-14 font-bold text-lg">
                      Dashboard
                    </button>
                  </Link>
                  <button
                    className="w-full border border-border/50 rounded-full h-14 font-bold text-lg"
                    onClick={() => signOut()}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 mt-4">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full border border-border/50 rounded-full h-14 font-bold text-lg">
                      Log In
                    </button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full bg-primary text-primary-foreground rounded-full h-14 font-bold text-lg shadow-lg shadow-primary/20">
                      Get Started
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
