'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';

export function useGlobalShortcuts(onOpenCommandPalette: () => void) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  // Track the previous key to support sequences like "g" then "d"
  const previousKeyRef = useRef<string | null>(null);
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      const activeElement = document.activeElement;
      if (activeElement) {
        const tagName = activeElement.tagName.toLowerCase();
        const isInput = tagName === 'input' || tagName === 'textarea' || tagName === 'select';
        const isEditable = activeElement.getAttribute('contenteditable') === 'true';
        if (isInput || isEditable) return;
      }

      // Cmd+K or Ctrl+K to open search/command palette
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenCommandPalette();
        return;
      }

      // Cmd+Shift+L to toggle theme
      if (e.key === 'L' && (e.metaKey || e.ctrlKey) && e.shiftKey) {
        e.preventDefault();
        setTheme(theme === 'dark' ? 'light' : 'dark');
        return;
      }

      const key = e.key.toLowerCase();

      // Handle sequence shortcuts
      if (previousKeyRef.current === 'g') {
        let matched = true;
        switch (key) {
          case 'd':
            router.push('/dashboard');
            break;
          case 'b':
            router.push('/dashboard/collections'); // Assuming bookmarks/collections map here
            break;
          case 'c':
            router.push('/collections');
            break;
          case 'p':
            router.push('/dashboard/profile');
            break;
          case 'h':
            router.push('/');
            break;
          default:
            matched = false;
        }

        if (matched) {
          e.preventDefault();
          previousKeyRef.current = null;
          if (sequenceTimeoutRef.current) clearTimeout(sequenceTimeoutRef.current);
          return;
        }
      }

      // Record key for sequence
      if (key === 'g') {
        previousKeyRef.current = 'g';
        if (sequenceTimeoutRef.current) clearTimeout(sequenceTimeoutRef.current);
        sequenceTimeoutRef.current = setTimeout(() => {
          previousKeyRef.current = null;
        }, 1000); // 1 second to complete the sequence
      } else {
        // Reset sequence if another key is pressed
        previousKeyRef.current = null;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (sequenceTimeoutRef.current) clearTimeout(sequenceTimeoutRef.current);
    };
  }, [router, theme, setTheme, onOpenCommandPalette]);
}
