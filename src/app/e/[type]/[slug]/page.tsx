import * as React from 'react';
import { notFound } from 'next/navigation';
import { GraphService } from '@/services/graph.service';
import { EntityIndex, EntityType } from '@/models/EntityIndex';
import { connectToDatabase } from '@/lib/db/mongoose';
import Link from 'next/link';

import { KnowledgeGraph } from '@/components/graph/KnowledgeGraph';

export async function generateMetadata(props: { params: Promise<{ type: string; slug: string }> }) {
  const params = await props.params;
  await connectToDatabase();

  const entity = await EntityIndex.findOne({
    type: params.type.toUpperCase() as EntityType,
    slug: params.slug,
  });

  if (!entity) return { title: 'Not Found' };

  return {
    title: `${entity.title} | ToolHive Graph`,
    description: entity.description,
  };
}

export default async function UniversalEntityPage(props: {
  params: Promise<{ type: string; slug: string }>;
}) {
  const params = await props.params;
  await connectToDatabase();

  const entity = await EntityIndex.findOne({
    type: params.type.toUpperCase() as EntityType,
    slug: params.slug,
  });

  if (!entity) notFound();

  const graphService = new GraphService();
  const rawGraphData = await graphService.findConnectedEntities(entity._id.toString(), 2);

  // Format data for react-force-graph
  let graphData = null;
  if (rawGraphData) {
    const nodes = [
      { id: rawGraphData.root._id.toString(), name: rawGraphData.root.title, group: 1, val: 20 },
      ...rawGraphData.connections.map((c: any) => ({
        id: c.entity._id.toString(),
        name: c.entity.title,
        group: 2,
        val: 10,
      })),
    ];

    const links = rawGraphData.connections.map((c: any) => ({
      source: rawGraphData.root._id.toString(),
      target: c.entity._id.toString(),
      name: c.type,
    }));

    graphData = { nodes, links };
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {/* Smart Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/">Home</Link>
        <span>/</span>
        <span className="capitalize">{params.type.toLowerCase()}</span>
        <span>/</span>
        <span className="text-foreground">{entity.title}</span>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start mb-16">
        <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-2xl bg-muted/50 flex items-center justify-center p-4">
          {entity.image ? (
            <img
              src={entity.image}
              alt={entity.title}
              className="w-full h-full object-contain rounded-xl"
            />
          ) : (
            <span className="text-4xl font-bold text-primary">{entity.title.charAt(0)}</span>
          )}
        </div>

        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold">{entity.title}</h1>
              <p className="text-xl text-muted-foreground mt-2">{entity.description}</p>
            </div>

            <div className="flex items-center gap-3">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                {entity.type}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Related Content (Graph Driven) */}
      {rawGraphData && rawGraphData.connections.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Connected Graph</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {rawGraphData.connections.map((conn: any, idx: number) => (
              <Link key={idx} href={`/e/${conn.entity.type.toLowerCase()}/${conn.entity.slug}`}>
                <div className="p-4 rounded-xl border border-border/50 bg-card hover:border-primary/50 transition-colors h-full">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                    {conn.type.replace('_', ' ')}
                  </div>
                  <div className="font-semibold text-lg">{conn.entity.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Knowledge Graph component */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6">Interactive Knowledge Graph</h2>
        <div className="h-[400px] md:h-[600px] w-full rounded-2xl border border-border bg-black/50 flex items-center justify-center overflow-hidden">
          {graphData ? (
            <KnowledgeGraph data={graphData} />
          ) : (
            <KnowledgeGraph /> // Render with default mock data if no real data
          )}
        </div>
      </section>
    </div>
  );
}
