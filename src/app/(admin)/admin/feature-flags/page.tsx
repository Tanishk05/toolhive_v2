import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { FeatureFlag } from '@/models';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export const metadata = {
  title: 'Feature Flags | ToolHive Admin',
};

async function getFeatureFlags() {
  await connectToDatabase();
  const flags = await FeatureFlag.find({}).lean();
  return flags.map((f) => ({
    ...f,
    _id: f._id.toString(),
  }));
}

export default async function FeatureFlagsPage() {
  const flags = await getFeatureFlags();

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Feature Flags</h2>
          <p className="text-muted-foreground">Toggle experimental features across the platform.</p>
        </div>
        <Button>
          <Icon name="Plus" className="mr-2 h-4 w-4" /> New Flag
        </Button>
      </div>

      <div className="grid gap-4">
        {flags.length === 0 ? (
          <Card className="bg-card/50 backdrop-blur-sm border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Icon name="FlagOff" className="h-12 w-12 text-muted-foreground opacity-50 mb-4" />
              <p className="text-lg font-medium">No feature flags configured.</p>
              <p className="text-muted-foreground text-sm max-w-sm mt-1">
                Create a feature flag to safely test new features in production without code
                deployments.
              </p>
            </CardContent>
          </Card>
        ) : (
          flags.map((flag: any) => (
            <Card key={flag._id} className="bg-card/50 backdrop-blur-sm">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    {flag.key}
                    {flag.isEnabled ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-success/20 text-success uppercase">
                        Enabled
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground uppercase">
                        Disabled
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {flag.description || 'No description provided.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button variant={flag.isEnabled ? 'destructive' : 'default'} size="sm">
                    {flag.isEnabled ? 'Disable' : 'Enable'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}

        {/* Dummy examples to show structure if db is empty */}
        {flags.length === 0 && (
          <>
            <Card className="bg-card/50 backdrop-blur-sm opacity-60">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    enable_semantic_search
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground uppercase">
                      Disabled
                    </span>
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Uses vector embeddings for global search instead of text index.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled>
                    Edit
                  </Button>
                  <Button size="sm" disabled>
                    Enable
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 backdrop-blur-sm opacity-60">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    show_holiday_banner
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-success/20 text-success uppercase">
                      Enabled
                    </span>
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Displays the seasonal discount banner on the homepage.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled>
                    Edit
                  </Button>
                  <Button variant="destructive" size="sm" disabled>
                    Disable
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
