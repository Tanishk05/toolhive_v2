'use client';

import * as React from 'react';
import ReactFlow, { Background, Controls, MiniMap, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

export const CompatibilityGraph = () => {
  const [entity, setEntity] = React.useState('');
  const [nodes, setNodes] = React.useState<Node[]>([]);
  const [edges, setEdges] = React.useState<Edge[]>([]);
  const [loading, setLoading] = React.useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/compatibility-graph', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entityName: entity }),
      });
      const data = await res.json();
      if (data.success) {
        setNodes(data.nodes);
        setEdges(data.edges);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle>Compatibility & Knowledge Graph</CardTitle>
      </CardHeader>
      <div className="p-4 pt-0 border-b">
        <form onSubmit={handleSearch} className="flex gap-4">
          <Input
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            placeholder="Search an AI tool (e.g., ChatGPT)..."
          />
          <Button disabled={loading || !entity}>Visualize</Button>
        </form>
      </div>
      <div className="flex-1 w-full bg-muted/20">
        {nodes.length > 0 ? (
          <ReactFlow nodes={nodes} edges={edges} fitView>
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            Search for an entity to generate its graph.
          </div>
        )}
      </div>
    </Card>
  );
};
