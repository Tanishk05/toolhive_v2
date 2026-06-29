import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icon } from '@/components/ui/icon';

export const metadata = {
  title: 'Platform Settings | ToolHive Admin',
};

export default function SettingsPage() {
  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Platform Settings</h2>
        <p className="text-muted-foreground">
          Manage global configuration, branding, and integrations.
        </p>
      </div>

      <div className="grid gap-6">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Global Branding</CardTitle>
            <CardDescription>Configure the main identity of the platform.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">Site Name</Label>
              <Input id="siteName" defaultValue="ToolHive" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Support Email</Label>
              <Input id="contactEmail" defaultValue="hello@toolhive.com" />
            </div>
            <div className="pt-2">
              <Button>Save Branding</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Analytics Integrations</CardTitle>
            <CardDescription>Configure third-party tracking.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gaId">Google Analytics ID</Label>
              <Input id="gaId" defaultValue="G-XXXXXXXXXX" placeholder="G-..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clarityId">MS Clarity Project ID</Label>
              <Input id="clarityId" defaultValue="clarity-project-id" />
            </div>
            <div className="pt-2">
              <Button>Update Analytics</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <Icon name="TriangleAlert" className="h-5 w-5" /> Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-xl bg-destructive/5">
              <div>
                <h4 className="font-medium text-destructive">Maintenance Mode</h4>
                <p className="text-sm text-muted-foreground">
                  Temporarily disable public access to the platform.
                </p>
              </div>
              <Button variant="destructive">Enable</Button>
            </div>
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-xl bg-destructive/5">
              <div>
                <h4 className="font-medium text-destructive">Clear Caches</h4>
                <p className="text-sm text-muted-foreground">
                  Force invalidate all edge and CDN caches.
                </p>
              </div>
              <Button variant="destructive">Clear Caches</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
