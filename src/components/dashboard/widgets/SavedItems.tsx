import * as React from 'react';
import Link from 'next/link';
import { FolderHeart, ArrowRight } from 'lucide-react';
import { GlassCard } from '@/components/shared/cards';

export function SavedItems({ bookmarks }: { bookmarks: any[] }) {
  if (!bookmarks || bookmarks.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FolderHeart className="h-5 w-5 text-primary" /> Saved Items
        </h2>
        <Link
          href="/dashboard/bookmarks"
          className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center"
        >
          View All <ArrowRight className="ml-1 h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {bookmarks.slice(0, 6).map((bookmark) => {
          const item = bookmark.targetId;
          if (!item) return null;

          const linkBase =
            bookmark.targetType === 'Tool'
              ? '/tools'
              : bookmark.targetType === 'Workflow'
                ? '/workflows'
                : '/collections';

          return (
            <Link
              key={bookmark._id.toString()}
              href={`${linkBase}/${item.slug}`}
              className="block h-full"
            >
              <GlassCard className="p-6 h-full flex flex-col hover:border-primary/50 transition-all hover:-translate-y-1 hover:shadow-floating rounded-[1.5rem]">
                <div className="flex items-center gap-4">
                  {item.logo ? (
                    <img
                      src={item.logo}
                      alt={item.name || item.title}
                      className="w-12 h-12 rounded-xl bg-background object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {(item.name || item.title)?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-base line-clamp-1">{item.name || item.title}</h4>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-1">
                      {bookmark.targetType}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
