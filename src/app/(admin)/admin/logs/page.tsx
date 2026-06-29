import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AuditLog } from '@/models';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export const metadata = {
  title: 'Audit Logs | ToolHive Admin',
};

async function getAuditLogs() {
  await connectToDatabase();
  const logs = await AuditLog.find({})
    .populate('userId', 'name email image')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return logs.map((l) => ({
    ...l,
    _id: l._id.toString(),
    userId: l.userId ? { ...(l.userId as any), _id: (l.userId as any)._id?.toString() } : null,
  }));
}

export default async function AuditLogsPage() {
  const logs = await getAuditLogs();

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Audit Logs</h2>
          <p className="text-muted-foreground">Every administrative action is recorded here.</p>
        </div>
        <Button variant="outline">
          <Icon name="Download" className="mr-2 h-4 w-4" /> Export
        </Button>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
          <CardDescription>Showing last 50 logged actions.</CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-xl">
              <Icon name="ScrollText" className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">No audit logs recorded yet.</p>
              <p className="text-sm mt-1">Actions performed in the admin panel will appear here.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log: any) => (
                <div
                  key={log._id}
                  className="flex items-start gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div
                    className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      log.status === 'SUCCESS'
                        ? 'bg-success/10 text-success'
                        : 'bg-destructive/10 text-destructive'
                    }`}
                  >
                    <Icon name={log.status === 'SUCCESS' ? 'Check' : 'X'} className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {(log.userId as any)?.name || 'System'}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                        {log.action}
                      </span>
                    </div>
                    {log.entityType && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {log.entityType} · {log.entityId?.toString()}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
