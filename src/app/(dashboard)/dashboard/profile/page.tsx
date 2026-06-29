import * as React from 'react';
import { auth } from '@/auth';
import { User as UserIcon, Mail, Shield, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const metadata = {
  title: 'Profile - ToolHive',
};

export default async function ProfileDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const user = session.user as any;

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-4xl mx-auto space-y-12">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <UserIcon className="h-8 w-8 text-primary" /> Profile
        </h1>
        <p className="text-muted-foreground">
          Manage your personal information and public profile.
        </p>
      </div>

      <div className="space-y-8">
        <section className="bg-card border border-border/50 rounded-3xl p-8">
          <h2 className="text-xl font-bold mb-6 border-b border-border/50 pb-4">
            Personal Information
          </h2>
          <div className="flex flex-col md:flex-row gap-8">
            <div className="shrink-0 flex flex-col items-center gap-4">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-32 w-32 rounded-full border-4 border-background shadow-xl"
                />
              ) : (
                <div className="h-32 w-32 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-4xl shadow-xl">
                  {user.name?.[0] || 'U'}
                </div>
              )}
              <Button variant="outline" size="sm">
                Change Avatar
              </Button>
            </div>

            <div className="flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                  <Input defaultValue={user.name} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Display Name</label>
                  <Input defaultValue={user.name?.split(' ')[0]} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Email Address</label>
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input defaultValue={user.email} disabled className="pl-10 bg-accent/50" />
                  </div>
                  <Button variant="outline">Change Email</Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Bio</label>
                <textarea
                  className="w-full min-h-[100px] p-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Tell the community a bit about yourself..."
                ></textarea>
              </div>

              <Button className="mt-4">Save Changes</Button>
            </div>
          </div>
        </section>

        <section className="bg-card border border-border/50 rounded-3xl p-8">
          <h2 className="text-xl font-bold mb-6 border-b border-border/50 pb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" /> Security & Account
          </h2>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
              <div>
                <h3 className="font-semibold mb-1">Password</h3>
                <p className="text-sm text-muted-foreground">
                  Set a password to log in without social providers.
                </p>
              </div>
              <Button variant="outline">Set Password</Button>
            </div>

            <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
              <div>
                <h3 className="font-semibold mb-1">Connected Accounts</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> GitHub Connected
                </div>
              </div>
              <Button variant="outline">Manage Connections</Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
