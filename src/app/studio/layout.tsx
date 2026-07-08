import React from 'react';
import { auth } from '@/auth';
import { StudioSidebar } from '@/components/studio/StudioSidebar';

export const metadata = {
  title: 'ToolHive Studio | Premium Native AI Apps',
  description: 'First-party AI applications built natively into ToolHive.',
};

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-background flex overflow-hidden selection:bg-primary/20">
      {/* Universal Resizable/Collapsible Sidebar */}
      <StudioSidebar user={session?.user} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#0A0A0A]">
        {/* Universal Studio Routing Space */}
        <div className="flex-1 flex flex-col min-h-0 relative">{children}</div>
      </main>
    </div>
  );
}
