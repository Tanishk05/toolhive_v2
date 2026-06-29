import * as React from 'react';
import { auth } from '@/auth';
import { Settings as SettingsIcon, Monitor, Bell, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Settings - ToolHive',
};

export default async function SettingsDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-4xl mx-auto space-y-12">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <SettingsIcon className="h-8 w-8 text-primary" /> Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your workspace preferences and application settings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-2">
          <Button variant="secondary" className="w-full justify-start font-medium">
            <Monitor className="h-4 w-4 mr-3" /> Appearance
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground">
            <Bell className="h-4 w-4 mr-3" /> Notifications
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground">
            <Lock className="h-4 w-4 mr-3" /> Privacy
          </Button>
        </div>

        <div className="md:col-span-3 space-y-8">
          <section className="bg-card border border-border/50 rounded-3xl p-8">
            <h2 className="text-xl font-bold mb-6 border-b border-border/50 pb-4">Appearance</h2>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">Theme Preference</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="border-2 border-primary rounded-xl p-4 cursor-pointer bg-background relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent"></div>
                    <div className="relative z-10 flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <Monitor className="h-6 w-6 text-primary" />
                      </div>
                      <span className="font-medium text-sm">System</span>
                    </div>
                  </div>
                  <div className="border border-border rounded-xl p-4 cursor-pointer hover:border-primary/50 transition-colors bg-white">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-yellow-400"></span>
                      </div>
                      <span className="font-medium text-sm text-slate-900">Light</span>
                    </div>
                  </div>
                  <div className="border border-border rounded-xl p-4 cursor-pointer hover:border-primary/50 transition-colors bg-slate-950">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-slate-400"></span>
                      </div>
                      <span className="font-medium text-sm text-slate-100">Dark</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <Button>Save Preferences</Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
