import * as React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { ContextPanel } from '@/components/dashboard/ContextPanel';
import { MobileBottomNav } from '@/components/dashboard/MobileBottomNav';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/api/auth/signin?callbackUrl=/dashboard');
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground selection:bg-primary/20">
      {/* Desktop Left Navigation */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-border/50 bg-card/30 backdrop-blur-xl">
        <Sidebar user={session.user} />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col scroll-smooth">
        <div className="flex-1 w-full max-w-[1600px] mx-auto pb-20 lg:pb-0">{children}</div>
      </main>

      {/* Desktop Right Context Panel */}
      <aside className="hidden xl:flex w-80 flex-col border-l border-border/50 bg-card/30 backdrop-blur-xl">
        <ContextPanel user={session.user} />
      </aside>

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/80 backdrop-blur-xl safe-area-pb">
        <MobileBottomNav />
      </div>
    </div>
  );
}
