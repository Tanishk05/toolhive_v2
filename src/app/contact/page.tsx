import * as React from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { GlassCard } from '@/components/shared/cards';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Contact Us - ToolHive',
  description: 'Get in touch with the ToolHive team.',
};

export default function ContactPage() {
  return (
    <>
      <PublicNav />
      <main className="flex min-h-screen flex-col pt-32 pb-24">
        <div className="container px-6 mx-auto max-w-lg">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight mb-4">Contact Us</h1>
            <p className="text-muted-foreground">
              Have a question or feedback? We'd love to hear from you.
            </p>
          </div>

          <GlassCard className="p-8">
            <form className="space-y-6">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Name
                </label>
                <Input id="name" placeholder="Jane Doe" />
              </div>
              <div className="grid gap-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input id="email" type="email" placeholder="jane@example.com" />
              </div>
              <div className="grid gap-2">
                <label htmlFor="message" className="text-sm font-medium">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="How can we help?"
                />
              </div>
              <Button type="button" className="w-full">
                Send Message
              </Button>
            </form>
          </GlassCard>
        </div>
      </main>
      <Footer />
    </>
  );
}
