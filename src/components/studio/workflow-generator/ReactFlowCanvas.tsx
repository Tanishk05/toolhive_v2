'use client';

import React, { useMemo } from 'react';
import ReactFlow, { Background, Controls, MiniMap, NodeProps, Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import { Zap, Play, Filter, Box } from 'lucide-react';

// Custom Node Component to match ToolHive's aesthetic
const CustomNode = ({ data }: NodeProps) => {
  const getIcon = () => {
    switch (data.type) {
      case 'trigger':
        return <Zap className="w-4 h-4 text-purple-500" />;
      case 'action':
        return <Play className="w-4 h-4 text-blue-500" />;
      case 'condition':
        return <Filter className="w-4 h-4 text-amber-500" />;
      default:
        return <Box className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getBorderColor = () => {
    switch (data.type) {
      case 'trigger':
        return 'border-purple-500/50';
      case 'action':
        return 'border-blue-500/50';
      case 'condition':
        return 'border-amber-500/50';
      default:
        return 'border-border';
    }
  };

  return (
    <div
      className={`px-4 py-3 rounded-2xl bg-card border ${getBorderColor()} shadow-lg min-w-[200px]`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-muted-foreground" />

      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg bg-muted">{getIcon()}</div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {data.type}
          </div>
          <div className="font-semibold text-foreground text-sm">{data.label}</div>
        </div>
      </div>
      <div className="text-xs text-muted-foreground">{data.description}</div>
      {data.toolName && (
        <div className="mt-2 text-xs font-medium px-2 py-1 bg-primary/10 text-primary rounded-md inline-block">
          {data.toolName}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-primary" />
    </div>
  );
};

interface ReactFlowCanvasProps {
  nodes: any[];
  edges: any[];
}

export function ReactFlowCanvas({
  nodes: initialNodes,
  edges: initialEdges,
}: ReactFlowCanvasProps) {
  // Transform LLM nodes into ReactFlow nodes
  const rfNodes = useMemo(() => {
    return initialNodes.map((n, i) => ({
      id: n.id,
      type: 'custom',
      position: { x: 250, y: i * 150 + 50 }, // Simple auto-layout vertically
      data: {
        type: n.type,
        label: n.label,
        toolName: n.toolName,
        description: n.description,
      },
    }));
  }, [initialNodes]);

  const rfEdges = useMemo(() => {
    return initialEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: true,
      style: { stroke: 'hsl(var(--primary))' },
    }));
  }, [initialEdges]);

  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);

  return (
    <div className="w-full h-[600px] border border-border/50 rounded-[2rem] overflow-hidden bg-surface relative">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        fitView
        className="bg-background/50"
      >
        <Background gap={20} color="hsl(var(--border))" />
        <Controls className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-xl" />
      </ReactFlow>
    </div>
  );
}
