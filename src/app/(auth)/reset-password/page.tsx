'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';
import { GlassCard } from '@/components/shared/cards';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    startTransition(async () => {
      // Mock action call
      await new Promise((r) => setTimeout(r, 1000));
      toast.success('Password reset successfully!');
      router.push('/login');
    });
  };

  return (
    <GlassCard className="p-8 w-full border-white/5">
      <div className="flex flex-col space-y-2 text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Reset password</h1>
        <p className="text-sm text-muted-foreground">Enter your new password below.</p>
      </div>

      <div className="grid gap-6">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Input
                id="password"
                type="password"
                placeholder="New password"
                leftIcon={<Icon name="Lock" size={16} />}
                disabled={isPending}
                {...register('password')}
              />
              {errors.password && (
                <span className="text-xs text-danger">{errors.password.message}</span>
              )}
            </div>
            <div className="grid gap-2">
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                leftIcon={<Icon name="Lock" size={16} />}
                disabled={isPending}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <span className="text-xs text-danger">{errors.confirmPassword.message}</span>
              )}
            </div>
            <Button type="submit" className="w-full mt-2" isLoading={isPending}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </GlassCard>
  );
}
