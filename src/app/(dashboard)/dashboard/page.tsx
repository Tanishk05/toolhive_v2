import * as React from 'react';
import { auth } from '@/auth';
import { HistoryService } from '@/services/history.service';
import { InteractionService } from '@/services/interaction.service';
import { WelcomeWidget } from '@/components/dashboard/widgets/WelcomeWidget';
import { ContinueExploring } from '@/components/dashboard/widgets/ContinueExploring';
import { SavedItems } from '@/components/dashboard/widgets/SavedItems';
import { Rocket } from 'lucide-react';

export const metadata = {
  title: 'Workspace - ToolHive',
  description: 'Your personal AI operating system.',
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const historyService = new HistoryService();
  const interactionService = new InteractionService();

  const [recentActivity, bookmarks] = await Promise.all([
    historyService.getRecentActivity(session.user.id, 8),
    interactionService.getUserBookmarks(session.user.id, undefined, 6),
  ]);

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-12">
      <WelcomeWidget user={session.user} />

      <ContinueExploring recentActivity={recentActivity} />

      <SavedItems bookmarks={bookmarks} />

      {/* Recommended For You - To be built dynamically via Recommender Service later. 
          For now, just a placeholder section matching the design. */}
      {!recentActivity.length && !bookmarks.length && (
        <section className="flex flex-col items-center justify-center py-32 text-center border rounded-3xl border-dashed bg-accent/10">
          <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-8 border border-border">
            <Rocket className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-3xl font-bold mb-4">Your workspace is empty</h3>
          <p className="text-lg text-muted-foreground max-w-lg mb-8">
            Start exploring the ToolHive ecosystem. Tools and workflows you view or save will appear
            here.
          </p>
        </section>
      )}
    </div>
  );
}
