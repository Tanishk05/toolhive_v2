'use client';

import * as React from 'react';
import { EditorRoot, EditorContent, type JSONContent } from 'novel';

interface BlogEditorProps {
  initialContent?: string;
}

export function BlogEditor({ initialContent }: BlogEditorProps) {
  // Convert raw string content to a minimal JSONContent structure if needed
  const defaultContent: JSONContent = initialContent
    ? {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: initialContent }],
          },
        ],
      }
    : {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: '' }],
          },
        ],
      };

  return (
    <div className="mt-8 border rounded-xl bg-background p-4 min-h-[500px]">
      <EditorRoot>
        <EditorContent
          className="w-full prose dark:prose-invert max-w-none"
          initialContent={defaultContent}
        />
      </EditorRoot>
    </div>
  );
}
