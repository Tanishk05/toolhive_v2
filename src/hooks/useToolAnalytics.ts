'use client';

import * as React from 'react';
import { useCallback } from 'react';

/**
 * Hook for tracking free tool analytics events.
 * Uses navigator.sendBeacon for non-blocking fire-and-forget tracking.
 */
export function useToolAnalytics(toolSlug: string) {
  const track = useCallback(
    (event: string, metadata?: Record<string, any>) => {
      try {
        const payload = JSON.stringify({ event, toolSlug, metadata });

        if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
          navigator.sendBeacon('/api/free-tools/analytics', payload);
        } else {
          // Fallback for environments without sendBeacon
          fetch('/api/free-tools/analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(() => {
            // Silently fail — analytics should never break the app
          });
        }
      } catch {
        // Silently fail
      }
    },
    [toolSlug]
  );

  const trackOpen = useCallback(() => track('tool_open'), [track]);
  const trackGenerate = useCallback(() => track('tool_generate'), [track]);
  const trackCopy = useCallback(() => track('tool_copy'), [track]);
  const trackShare = useCallback(() => track('tool_share'), [track]);
  const trackFavorite = useCallback(
    (favorited: boolean) => track('tool_favorite', { favorited }),
    [track]
  );
  const trackCollectionAdd = useCallback(
    (collectionId: string) => track('tool_collection_add', { collectionId }),
    [track]
  );

  return {
    track,
    trackOpen,
    trackGenerate,
    trackCopy,
    trackShare,
    trackFavorite,
    trackCollectionAdd,
  };
}
