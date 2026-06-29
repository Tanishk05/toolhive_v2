import * as React from 'react';
import { Star, ThumbsUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ReviewCardProps {
  review: any;
  className?: string;
}

export function ReviewCard({ review, className }: ReviewCardProps) {
  return (
    <div className={`rounded-xl border border-border bg-card p-5 ${className || ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {review.userId?.image ? (
            <img
              src={review.userId.image}
              alt={review.userId.name}
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary font-semibold">
              {review.userId?.name?.[0] || 'U'}
            </div>
          )}
          <div>
            <div className="font-medium flex items-center gap-2">
              {review.userId?.name || 'Anonymous'}
              {review.isVerifiedPurchase && (
                <span className="text-[10px] uppercase tracking-wider bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded">
                  Verified
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {review.createdAt
                ? formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })
                : 'Recently'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-4 w-4 ${
                star <= review.rating ? 'fill-yellow-500 text-yellow-500' : 'fill-muted text-muted'
              }`}
            />
          ))}
        </div>
      </div>

      {review.title && <h4 className="mt-4 font-semibold">{review.title}</h4>}
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{review.content}</p>

      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <button className="flex items-center gap-1 hover:text-primary transition-colors">
          <ThumbsUp className="h-3.5 w-3.5" />
          <span>{review.likeCount || 0} Helpful</span>
        </button>
      </div>
    </div>
  );
}
