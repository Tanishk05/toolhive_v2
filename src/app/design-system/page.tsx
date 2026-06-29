'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { Container, Grid, Section, Spacer, Stack } from '@/components/layout/primitives';
import { GlassCard, GradientCard, ToolCard } from '@/components/shared/cards';
import { EmptyState } from '@/components/shared/EmptyState';

export default function DesignSystemPage() {
  return (
    <Container className="py-12 pb-32">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight">ToolHive Design System</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Enterprise components, typography, and primitives for Phase 2.
        </p>
      </div>

      <Section className="py-6 border-b border-border/50">
        <h2 className="text-2xl font-semibold mb-6">Buttons</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <Button variant="default">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="success">Success</Button>
          <Button variant="glass">Glass</Button>
          <Button variant="gradient">Gradient</Button>
        </div>
        <Spacer size={4} />
        <div className="flex flex-wrap gap-4 items-center">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon">
            <Icon name="Plus" size={20} />
          </Button>
          <Button size="fab">
            <Icon name="Plus" size={24} />
          </Button>
        </div>
        <Spacer size={4} />
        <div className="flex flex-wrap gap-4 items-center">
          <Button leftIcon={<Icon name="Mail" size={16} />}>Left Icon</Button>
          <Button rightIcon={<Icon name="ArrowRight" size={16} />}>Right Icon</Button>
          <Button isLoading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section className="py-6 border-b border-border/50">
        <h2 className="text-2xl font-semibold mb-6">Badges</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <Badge variant="default">Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="glass">Glass</Badge>
        </div>
      </Section>

      <Section className="py-6 border-b border-border/50">
        <h2 className="text-2xl font-semibold mb-6">Inputs</h2>
        <div className="grid grid-cols-1 max-w-md gap-4">
          <Input placeholder="Standard Input" />
          <Input leftIcon={<Icon name="Search" size={16} />} placeholder="Search..." />
          <Input
            type="password"
            rightIcon={<Icon name="Eye" size={16} className="cursor-pointer" />}
            placeholder="Password"
          />
          <Input disabled placeholder="Disabled Input" />
        </div>
      </Section>

      <Section className="py-6">
        <h2 className="text-2xl font-semibold mb-6">Domain Cards</h2>
        <Grid>
          <GlassCard className="p-6">
            <h3 className="font-semibold mb-2">Glass Card</h3>
            <p className="text-sm text-muted-foreground">
              Premium glassmorphism backdrop blur effect.
            </p>
          </GlassCard>

          <GradientCard className="p-6">
            <h3 className="font-semibold mb-2">Gradient Card</h3>
            <p className="text-sm text-muted-foreground">
              Subtle gradient border with glowing hover effect.
            </p>
          </GradientCard>

          <ToolCard
            name="SuperGPT"
            category="AI Assistant"
            description="The most powerful AI assistant for your daily workflows, now featuring advanced context windows."
            icon="Bot"
            isFeatured
          />
        </Grid>

        <Spacer size={8} />

        <EmptyState
          title="No Tools Found"
          description="We couldn't find any tools matching your search criteria. Try adjusting your filters."
          action={
            <Button variant="outline" className="mt-4">
              Clear Filters
            </Button>
          }
        />
      </Section>
    </Container>
  );
}
