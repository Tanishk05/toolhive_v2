import * as React from 'react';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="absolute left-8 top-8 hidden items-center space-x-2 lg:flex text-muted-foreground hover:text-foreground transition-colors"
      >
        <Icon name="ArrowLeft" size={20} />
        <span className="font-medium">Back to ToolHive</span>
      </Link>

      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg mb-6">
            <Icon name="Hexagon" size={28} />
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
