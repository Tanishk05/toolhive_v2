'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils';
import { Icon } from './icon';

export interface TreeViewNode {
  id: string;
  label: string;
  icon?: string;
  children?: TreeViewNode[];
}

export interface TreeViewProps {
  data: TreeViewNode[];
  onSelect?: (node: TreeViewNode) => void;
  className?: string;
}

function TreeNode({
  node,
  level,
  onSelect,
}: {
  node: TreeViewNode;
  level: number;
  onSelect?: (node: TreeViewNode) => void;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="w-full">
      <div
        className={cn(
          'flex cursor-pointer items-center py-1 hover:bg-accent/50 rounded-md transition-colors',
          level > 0 && 'ml-4'
        )}
        onClick={() => {
          if (hasChildren) setIsOpen(!isOpen);
          onSelect?.(node);
        }}
      >
        <div className="flex w-4 items-center justify-center mr-1">
          {hasChildren && (
            <Icon
              name="ChevronRight"
              size={14}
              className={cn('transition-transform duration-200', isOpen && 'rotate-90')}
            />
          )}
        </div>
        {node.icon && (
          <Icon name={node.icon as any} size={16} className="mr-2 text-muted-foreground" />
        )}
        <span className="text-sm">{node.label}</span>
      </div>
      <AnimatePresence>
        {hasChildren && isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-l border-border/50 ml-2.5 pl-2"
          >
            {node.children!.map((child) => (
              <TreeNode key={child.id} node={child} level={level + 1} onSelect={onSelect} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TreeView({ data, onSelect, className }: TreeViewProps) {
  return (
    <div className={cn('w-full', className)}>
      {data.map((node) => (
        <TreeNode key={node.id} node={node} level={0} onSelect={onSelect} />
      ))}
    </div>
  );
}
