import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'Media Library | ToolHive Admin',
};

// Dummy media for the UI structure
const DUMMY_MEDIA = [
  {
    id: 1,
    name: 'hero-banner-v3.png',
    size: '2.4 MB',
    type: 'image/png',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop',
  },
  {
    id: 2,
    name: 'chatgpt-logo.svg',
    size: '45 KB',
    type: 'image/svg+xml',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  },
  {
    id: 3,
    name: 'workflow-diagram.png',
    size: '1.1 MB',
    type: 'image/png',
    url: 'https://images.unsplash.com/photo-1555949963-aa79dcee57d5?q=80&w=2670&auto=format&fit=crop',
  },
  {
    id: 4,
    name: 'seo-optimized-bg.jpg',
    size: '3.2 MB',
    type: 'image/jpeg',
    url: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2670&auto=format&fit=crop',
  },
];

export default function MediaLibraryPage() {
  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Media Library</h2>
          <p className="text-muted-foreground">Manage centralized platform assets and uploads.</p>
        </div>
        <Button>
          <Icon name="Upload" className="mr-2 h-4 w-4" /> Upload Files
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Icon name="Search" className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search media..." className="pl-9 bg-card" />
        </div>
        <div className="flex items-center gap-2 border rounded-md bg-card p-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 bg-muted">
            <Icon name="Grid2x2" className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
            <Icon name="List" className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {/* Upload Dropzone */}
        <Card className="aspect-square flex flex-col items-center justify-center border-dashed border-2 border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer">
          <Icon name="CloudUpload" className="h-10 w-10 text-primary mb-2 opacity-80" />
          <p className="text-sm font-medium text-primary">Drag & Drop</p>
          <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
        </Card>

        {DUMMY_MEDIA.map((media) => (
          <Card
            key={media.id}
            className="aspect-square overflow-hidden group relative bg-card/50 backdrop-blur-sm"
          >
            <img
              src={media.url}
              alt={media.name}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full">
                <Icon name="Eye" className="h-4 w-4" />
              </Button>
              <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full">
                <Icon name="Copy" className="h-4 w-4" />
              </Button>
              <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full">
                <Icon name="Trash2" className="h-4 w-4" />
              </Button>
            </div>
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform">
              <p className="text-xs text-white font-medium truncate">{media.name}</p>
              <p className="text-[10px] text-white/70">{media.size}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
