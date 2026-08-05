'use client';

import React, { useEffect, useState } from 'react';
import { ExplainableRecommendationCard } from './ExplainableRecommendationCard';
import { Compass } from 'lucide-react';

import { useSession } from 'next-auth/react';

export function PersonalizedSection() {
  const { data: session } = useSession();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecs() {
      try {
        const userId = session?.user?.id || 'anonymous_user_1';
        const res = await fetch(`/api/recommendations?userId=${userId}&limit=4`);
        const data = await res.json();
        if (data.success && data.data.recommendations) {
          setRecommendations(data.data.recommendations);
        }
      } catch (err) {
        console.error('Failed to load recommendations', err);
      } finally {
        setLoading(false);
      }
    }
    fetchRecs();
  }, [session?.user?.id]);

  if (loading) {
    return (
      <section className="py-12 border-t border-border/50">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted w-64 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-muted rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) return null;

  return (
    <section className="py-12 border-t border-border/50">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Compass className="w-5 h-5 text-primary" />
            </div>
            Recommended For You
          </h2>
          <p className="text-muted-foreground mt-2">
            Personalized discovery based on your interactions and graph intelligence.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 pt-4">
        {recommendations.map((rec) => (
          <ExplainableRecommendationCard key={rec.tool._id} recommendation={rec} />
        ))}
      </div>
    </section>
  );
}
