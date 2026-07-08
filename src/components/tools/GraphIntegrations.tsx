import React from 'react';
import Link from 'next/link';
import { TraversalService } from '@/lib/graph/services/TraversalService';
import { Plug2 } from 'lucide-react';
import Image from 'next/image';

interface GraphIntegrationsProps {
  toolId: string;
}

export async function GraphIntegrations({ toolId }: GraphIntegrationsProps) {
  const traversalService = new TraversalService();
  // Fetch INTEGRATES_WITH edges
  const integrations = await traversalService.getNeighbors(toolId, 'INTEGRATES_WITH');

  if (!integrations || integrations.length === 0) {
    return null;
  }

  return (
    <section id="integrations" className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Plug2 className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Integrations Ecosystem</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {integrations.map((integration) => (
          <Link
            key={integration._id.toString()}
            href={`/tools/${integration.slug}`}
            className="flex flex-col items-center gap-3 p-4 bg-card border border-border/50 rounded-2xl hover:border-primary/50 hover:shadow-lg transition-all text-center group"
          >
            <div className="w-12 h-12 rounded-xl bg-muted border border-border/50 flex items-center justify-center overflow-hidden">
              {integration.image ? (
                <Image
                  src={integration.image}
                  alt={integration.title}
                  width={48}
                  height={48}
                  className="object-cover"
                />
              ) : (
                <span className="font-bold text-muted-foreground">
                  {integration.title.charAt(0)}
                </span>
              )}
            </div>
            <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
              {integration.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
