'use no memo';
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { submitReviewAction } from '@/app/actions/interaction';

const reviewSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5),
  title: z.string().optional(),
  content: z.string().min(10, 'Review must be at least 10 characters').max(1000),
});

type ReviewValues = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  targetId: string;
  targetType: 'Tool' | 'Workflow';
  onSuccess?: () => void;
}

export function ReviewForm({ targetId, targetType, onSuccess }: ReviewFormProps) {
  const [ratingHover, setRatingHover] = React.useState(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      title: '',
      content: '',
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const rating = watch('rating');

  const onSubmit = async (data: ReviewValues) => {
    setIsSubmitting(true);
    try {
      const result = await submitReviewAction(targetId, targetType, data);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Review submitted successfully!');
        reset();
        onSuccess?.();
      }
    } catch (e) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border border-border bg-card p-5"
    >
      <div>
        <label className="mb-2 block text-sm font-medium">Your Rating</label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="focus:outline-none"
              onMouseEnter={() => setRatingHover(star)}
              onMouseLeave={() => setRatingHover(0)}
              onClick={() => setValue('rating', star, { shouldValidate: true })}
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  star <= (ratingHover || rating)
                    ? 'fill-yellow-500 text-yellow-500'
                    : 'fill-muted text-muted hover:fill-yellow-500/50'
                }`}
              />
            </button>
          ))}
        </div>
        {errors.rating && <p className="mt-1 text-xs text-red-500">{errors.rating.message}</p>}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-muted-foreground">
          Title (Optional)
        </label>
        <Input placeholder="Sum up your experience" {...register('title')} />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-muted-foreground">Review</label>
        <Textarea
          placeholder="What did you like or dislike?"
          className="min-h-[100px] resize-y"
          {...register('content')}
        />
        {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content.message}</p>}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting}>
          Submit Review
        </Button>
      </div>
    </form>
  );
}
