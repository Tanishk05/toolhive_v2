import * as React from 'react';
import { auth } from '@/auth';
import { NotificationService } from '@/services/notification.service';
import { Bell, CheckCircle2, MessageSquare, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export const metadata = {
  title: 'Notifications - ToolHive',
};

export default async function NotificationsDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const notificationService = new NotificationService();
  const notifications = await notificationService.getUserNotifications(session.user.id);

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-4xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
            <Bell className="h-8 w-8 text-primary" /> Notifications
          </h1>
          <p className="text-muted-foreground">
            Stay updated on your tools, collections, and community interactions.
          </p>
        </div>
        {notifications.length > 0 && (
          <Button variant="outline">
            <CheckCircle2 className="h-4 w-4 mr-2" /> Mark all as read
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((notification: any) => {
            let Icon = Bell;
            if (notification.type === 'SYSTEM') Icon = CheckCircle2;
            if (notification.type === 'REVIEW') Icon = MessageSquare;
            if (notification.type === 'COLLECTION') Icon = PlusCircle;

            return (
              <div
                key={notification._id.toString()}
                className={`p-6 rounded-2xl border transition-colors flex gap-4 ${
                  notification.isRead
                    ? 'bg-card border-border/50 opacity-70'
                    : 'bg-accent/20 border-primary/20'
                }`}
              >
                <div
                  className={`mt-1 shrink-0 ${notification.isRead ? 'text-muted-foreground' : 'text-primary'}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-lg">{notification.title}</h4>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-3">{notification.message}</p>

                  {notification.link && (
                    <Button variant="link" className="p-0 h-auto" asChild>
                      <Link href={notification.link}>View Details</Link>
                    </Button>
                  )}
                </div>
                {!notification.isRead && (
                  <div className="shrink-0 flex items-center">
                    <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]"></div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <section className="flex flex-col items-center justify-center py-24 text-center border rounded-3xl border-dashed bg-accent/5">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
              <Bell className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">You're all caught up!</h3>
            <p className="text-muted-foreground max-w-md">
              You don't have any new notifications at this time.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
