import * as React from 'react';
import { GlassCard } from '@/components/shared/cards';
import { Icon, IconName } from '@/components/ui/icon';
import Link from 'next/link';

const SOLUTIONS: { name: string; description: string; icon: IconName }[] = [
  {
    name: 'Marketing',
    description: 'SEO, Content Creation, and Social Media automations.',
    icon: 'Megaphone',
  },
  {
    name: 'Development',
    description: 'Code generation, debugging, and deployment tools.',
    icon: 'Code',
  },
  {
    name: 'Design',
    description: 'UI/UX generation, asset creation, and branding.',
    icon: 'Palette',
  },
  {
    name: 'Sales',
    description: 'Lead generation, outreach, and CRM automations.',
    icon: 'TrendingUp',
  },
  {
    name: 'Customer Support',
    description: 'Chatbots, ticket resolution, and sentiment analysis.',
    icon: 'Headset',
  },
  {
    name: 'HR & Recruiting',
    description: 'Resume screening, interviewing, and onboarding.',
    icon: 'Users',
  },
  {
    name: 'Finance',
    description: 'Forecasting, bookkeeping, and expense management.',
    icon: 'DollarSign',
  },
  { name: 'Legal', description: 'Contract analysis, compliance, and drafting.', icon: 'Scale' },
];

export function BusinessSolutions() {
  return (
    <section className="py-24 relative">
      <div className="container px-6 mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
          Built for Your Industry
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-16">
          Find the exact AI tools and workflows tailored to solve the unique challenges of your
          profession.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {SOLUTIONS.map((solution) => (
            <Link key={solution.name} href={`/solutions/${solution.name.toLowerCase()}`}>
              <GlassCard className="p-6 h-full flex flex-col items-center text-center hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
                <div className="h-12 w-12 rounded-full bg-foreground/5 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon name={solution.icon} size={24} className="text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{solution.name}</h3>
                <p className="text-sm text-muted-foreground">{solution.description}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
