import { UserAffinity } from '../AffinityProfile';
import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import { Types } from 'mongoose';

export interface ExplainableRecommendation {
  tool: Partial<IEntityIndex>;
  score: number;
  reason: string;
  confidence: number;
  signals: string[];
}

export class RecommendationEngine {
  /**
   * Generates a personalized feed for a user.
   */
  static async generatePersonalizedFeed(
    profile: UserAffinity | null,
    limit: number = 10
  ): Promise<ExplainableRecommendation[]> {
    // 1. Fetch Candidate Pool
    // In production, you'd fetch from a fast indexing layer (e.g. Redis or Elastic).
    // Here we'll pull a broad set of trending and popular tools to rank.
    const candidates = await EntityIndex.find().sort({ popularity: -1 }).limit(100).lean().exec();

    const scoredCandidates: ExplainableRecommendation[] = [];

    // 2. Score Candidates
    for (const candidate of candidates) {
      // Skip tools the user already bookmarked
      if (profile?.bookmarkedToolIds.has(candidate._id.toString())) {
        continue;
      }

      let score = 0;
      let reason = 'Recommended because it is trending in the community';
      let confidence = 0.5;
      const signals: string[] = ['popularity'];

      const popScore = Math.min((candidate.popularity || 0) / 100, 1);
      score += popScore * 0.2; // Base popularity weight

      // Apply Affinity Profiling
      if (profile) {
        const catAffinity = profile.preferredCategories.get(candidate.type) || 0;
        if (catAffinity > 0) {
          score += (Math.min(catAffinity, 10) / 10) * 0.4;
          signals.push('category_affinity');
          if (catAffinity > 3) {
            reason = `Recommended because you frequently explore ${candidate.type.replace('_', ' ')}s`;
            confidence = 0.8;
          }
        }

        let tagAffinityScore = 0;
        if (candidate.tags) {
          for (const tag of candidate.tags) {
            tagAffinityScore += profile.preferredTags.get(tag) || 0;
          }
        }

        if (tagAffinityScore > 0) {
          score += (Math.min(tagAffinityScore, 10) / 10) * 0.3;
          signals.push('tag_affinity');
          if (tagAffinityScore > 5 && confidence < 0.9) {
            reason = `Recommended based on your interest in ${candidate.tags?.[0]}`;
            confidence = 0.85;
          }
        }
      }

      // Add a slight randomization for novelty/diversity (0 - 0.1)
      const noveltyBonus = Math.random() * 0.1;
      score += noveltyBonus;

      scoredCandidates.push({
        tool: candidate as Partial<IEntityIndex>,
        score,
        reason,
        confidence,
        signals,
      });
    }

    // 3. Rank
    scoredCandidates.sort((a, b) => b.score - a.score);

    // 4. Apply Diversity Penalty (Prevent consecutive tools of same category)
    const diverseResults: ExplainableRecommendation[] = [];
    const categoryCounts = new Map<string, number>();

    for (const rec of scoredCandidates) {
      if (diverseResults.length >= limit) break;

      const catCount = categoryCounts.get(rec.tool.type!) || 0;

      // If we already have 3 of this category, skip to enforce diversity
      if (catCount >= 3) {
        continue;
      }

      diverseResults.push(rec);
      categoryCounts.set(rec.tool.type!, catCount + 1);
    }

    return diverseResults;
  }
}
