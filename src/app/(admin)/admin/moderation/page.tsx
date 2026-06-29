import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Review } from '@/models';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export const metadata = {
  title: 'Moderation Center | ToolHive Admin',
};

async function getPendingReviews() {
  await connectToDatabase();
  const reviews = await Review.find({ moderationStatus: 'PENDING' })
    .populate('userId', 'name email image')
    .sort({ createdAt: -1 })
    .lean();

  return reviews.map((r) => ({
    ...r,
    _id: r._id.toString(),
  }));
}

export default async function ModerationCenterPage() {
  const pendingReviews = await getPendingReviews();

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Moderation Center</h2>
        <p className="text-muted-foreground">
          Review user-submitted content for spam, abuse, or quality issues.
        </p>
      </div>

      <div className="grid gap-6">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Pending Reviews Queue ({pendingReviews.length})</CardTitle>
            <CardDescription>Content awaiting moderator approval.</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingReviews.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
                <Icon name="ShieldCheck" className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>All caught up! No pending content to review.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingReviews.map((review: any) => (
                  <div
                    key={review._id}
                    className="p-4 border rounded-xl flex flex-col gap-4 bg-background"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {review.userId?.image ? (
                          <img
                            src={review.userId.image}
                            alt={review.userId.name}
                            className="h-10 w-10 rounded-full"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                            {review.userId?.name?.charAt(0) || 'U'}
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{review.userId?.name || 'Unknown User'}</p>
                          <p className="text-xs text-muted-foreground">Rating: {review.rating}/5</p>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div>
                      {review.title && <h4 className="font-medium mb-1">{review.title}</h4>}
                      <p className="text-sm text-muted-foreground">{review.content}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t mt-2">
                      <Button
                        size="sm"
                        className="bg-success text-success-foreground hover:bg-success/90"
                      >
                        <Icon name="Check" className="mr-2 h-4 w-4" /> Approve
                      </Button>
                      <Button size="sm" variant="destructive">
                        <Icon name="X" className="mr-2 h-4 w-4" /> Reject
                      </Button>
                      <Button size="sm" variant="outline" className="ml-auto">
                        <Icon name="Ban" className="mr-2 h-4 w-4" /> Suspend User
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
