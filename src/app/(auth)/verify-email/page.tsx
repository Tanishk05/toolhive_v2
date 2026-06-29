'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { GlassCard } from '@/components/shared/cards';
import Link from 'next/link';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = React.useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error'
  );

  React.useEffect(() => {
    if (!token) return;

    // Mock verification
    const timer = setTimeout(() => {
      // In reality we would call a server action here: verifyEmailAction(token)
      setStatus('success');
    }, 1500);
    return () => clearTimeout(timer);
  }, [token]);

  return (
    <GlassCard className="p-8 w-full border-white/5 text-center">
      {status === 'loading' && (
        <div className="py-4">
          <Icon name="LoaderCircle" className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
          <h1 className="text-xl font-semibold">Verifying your email...</h1>
          <p className="text-muted-foreground mt-2">Please wait while we verify your token.</p>
        </div>
      )}

      {status === 'success' && (
        <div className="py-4">
          <div className="mx-auto h-12 w-12 bg-success/10 text-success rounded-full flex items-center justify-center mb-4">
            <Icon name="CircleCheck" size={24} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight mb-2">Email Verified!</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Your email address has been successfully verified. You can now access all features.
          </p>
          <Link href="/login">
            <Button className="w-full">Continue to Login</Button>
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div className="py-4">
          <div className="mx-auto h-12 w-12 bg-danger/10 text-danger rounded-full flex items-center justify-center mb-4">
            <Icon name="CircleAlert" size={24} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight mb-2">Invalid Token</h1>
          <p className="text-sm text-muted-foreground mb-6">
            This verification link is invalid or has expired. Please request a new one.
          </p>
          <Link href="/login">
            <Button variant="outline" className="w-full">
              Return to Login
            </Button>
          </Link>
        </div>
      )}
    </GlassCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense
      fallback={
        <GlassCard className="p-8 w-full border-white/5 text-center">
          <div className="py-4">
            <Icon name="LoaderCircle" className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
            <h1 className="text-xl font-semibold">Loading...</h1>
          </div>
        </GlassCard>
      }
    >
      <VerifyEmailContent />
    </React.Suspense>
  );
}
