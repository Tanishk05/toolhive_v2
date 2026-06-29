'use client';

import React, { useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import react-force-graph-2d to prevent SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false });

interface GraphData {
  nodes: any[];
  links: any[];
}

export function KnowledgeGraph({ data }: { data?: GraphData }) {
  const fgRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    }

    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mock data if none provided
  const graphData = data || {
    nodes: [
      { id: '1', name: 'ToolHive', group: 1, val: 20 },
      { id: '2', name: 'ChatGPT', group: 2, val: 10 },
      { id: '3', name: 'OpenAI', group: 3, val: 15 },
      { id: '4', name: 'Cursor', group: 2, val: 10 },
      { id: '5', name: 'GPT-4', group: 4, val: 12 },
    ],
    links: [
      { source: '1', target: '2' },
      { source: '2', target: '3' },
      { source: '2', target: '5' },
      { source: '4', target: '5' },
      { source: '1', target: '4' },
    ],
  };

  return (
    <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden bg-background">
      <ForceGraph2D
        ref={fgRef}
        width={dimensions.width}
        height={dimensions.height}
        graphData={graphData}
        nodeLabel="name"
        nodeAutoColorBy="group"
        nodeRelSize={6}
        linkColor={() => 'rgba(255,255,255,0.2)'}
        linkWidth={1.5}
        d3VelocityDecay={0.3}
        onNodeClick={(node: any) => {
          // Center the camera on the clicked node
          if (fgRef.current) {
            fgRef.current.centerAt(node.x, node.y, 1000);
            fgRef.current.zoom(8, 2000);
          }
        }}
        nodeCanvasObject={(node: any, ctx, globalScale) => {
          const label = node.name;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          const textWidth = ctx.measureText(label).width;
          const bckgDimensions = [textWidth, fontSize].map((n) => n + fontSize * 0.2); // some padding

          ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
          // @ts-expect-error Type mismatch in external library
          ctx.fillRect(
            node.x - bckgDimensions[0] / 2,
            node.y - bckgDimensions[1] / 2,
            ...bckgDimensions
          );

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = node.color || '#fff';
          ctx.fillText(label, node.x || 0, node.y || 0);

          node.__bckgDimensions = bckgDimensions; // to re-use in nodePointerAreaPaint
        }}
      />
    </div>
  );
}
