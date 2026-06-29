'use client';

import * as React from 'react';
import { logActivityAction } from '@/app/actions/interaction';

interface ActivityTrackerProps {
  targetId: string;
  targetType: 'Tool' | 'Workflow' | 'Collection' | 'Blog';
  action?: 'VIEW' | 'SEARCH' | 'COMPARE';
  metadata?: Record<string, any>;
}

export function ActivityTracker({
  targetId,
  targetType,
  action = 'VIEW',
  metadata,
}: ActivityTrackerProps) {
  React.useEffect(() => {
    // Fire and forget server action to log activity
    logActivityAction(targetId, targetType, action, metadata).catch(() => {
      // Silently fail if logging fails
    });
  }, [targetId, targetType, action, metadata]);

  return null; // This is a silent tracking component
}
