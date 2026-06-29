import * as React from 'react';
import { Sparkles, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export function WelcomeWidget({ user }: { user: any }) {
  const hour = new Date().getHours();
  let greeting = 'Good evening';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 18) greeting = 'Good afternoon';

  return (
    <div className="relative rounded-[2rem] bg-card/40 backdrop-blur-md border border-border/50 p-8 md:p-12 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-soft">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Sparkles className="w-80 h-80 text-primary" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground mb-4">
          <Calendar className="h-4 w-4" />
          {format(new Date(), 'EEEE, MMMM do')}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          {greeting}, <span className="text-primary">{user.name?.split(' ')[0] || 'there'}</span>.
        </h1>
        <p className="text-xl text-muted-foreground max-w-xl leading-relaxed">
          Welcome to your personal AI workspace. You have 3 new notifications and 2 trending
          workflows waiting for you.
        </p>
      </div>

      <div className="relative z-10 flex gap-4 md:flex-col lg:flex-row shrink-0">
        <div className="bg-background/80 backdrop-blur-md rounded-2xl p-6 border border-border/50 flex-1 min-w-[160px] shadow-sm">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
            Bookmarked
          </p>
          <p className="text-3xl font-bold">12</p>
        </div>
        <div className="bg-background/80 backdrop-blur-md rounded-2xl p-6 border border-border/50 flex-1 min-w-[160px] shadow-sm">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
            Collections
          </p>
          <p className="text-3xl font-bold">3</p>
        </div>
      </div>
    </div>
  );
}
