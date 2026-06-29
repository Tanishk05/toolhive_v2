'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';
import { GlassCard } from '@/components/shared/cards';
import Link from 'next/link';
import { toast } from 'sonner';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isPending, startTransition] = React.useTransition();
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    startTransition(async () => {
      // Mock action call
      await new Promise((r) => setTimeout(r, 1000));
      toast.success('Reset link sent to your email.');
      setIsSubmitted(true);
    });
  };

  if (isSubmitted) {
    return (
      <GlassCard className="p-8 w-full border-white/5 text-center">
        <div className="flex justify-center mb-4">
          <div className="h-12 w-12 bg-success/10 text-success rounded-full flex items-center justify-center">
            <Icon name="CircleCheck" size={24} />
          </div>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight mb-2">Check your email</h1>
        <p className="text-sm text-muted-foreground mb-6">
          We have sent a password reset link to your email address.
        </p>
        <Link href="/login">
          <Button variant="outline" className="w-full">
            Return to login
          </Button>
        </Link>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-8 w-full border-white/5">
      <div className="flex flex-col space-y-2 text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Forgot password?</h1>
        <p className="text-sm text-muted-foreground">
          Enter your email address and we will send you a reset link.
        </p>
      </div>

      <div className="grid gap-6">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                leftIcon={<Icon name="Mail" size={16} />}
                disabled={isPending}
                {...register('email')}
              />
              {errors.email && <span className="text-xs text-danger">{errors.email.message}</span>}
            </div>
            <Button type="submit" className="w-full mt-2" isLoading={isPending}>
              Send Reset Link
            </Button>
          </div>
        </form>
      </div>
      <p className="mt-8 px-8 text-center text-sm text-muted-foreground">
        Remember your password?{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </GlassCard>
  );
}
