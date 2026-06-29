/**
 * EcosystemEngine — Phase 13.10 Autonomous Intelligence
 *
 * The autonomous brain of ToolHive. Contains static methods for:
 * - Computing multi-dimensional entity scores
 * - Detecting ecosystem health issues
 * - Generating trend scores
 * - Recommending entity consolidation
 *
 * Designed to be invoked by background workers, cron jobs, or admin triggers.
 */

export interface HealthIssue {
  entityId: string;
  entityType: string;
  issue:
    | 'OUTDATED_RELEASE'
    | 'BROKEN_LINK'
    | 'ABANDONED_REPO'
    | 'MISSING_DOCS'
    | 'SECURITY_VULN'
    | 'DUPLICATE_ENTITY'
    | 'ORPHAN_NODE';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  suggestedAction: string;
}

export interface TrendSignal {
  entityId: string;
  entityType: string;
  metric: string;
  previousValue: number;
  currentValue: number;
  delta: number;
  direction: 'RISING' | 'STABLE' | 'DECLINING';
}

export class EcosystemEngine {
  /**
   * Compute a multi-dimensional score for any ecosystem entity.
   * In production, each dimension would query real data (e.g., install counts, CVE exposure).
   */
  static computeEntityScore(entity: {
    popularity?: number;
    quality?: number;
    security?: number;
    community?: number;
    maintenance?: number;
    documentation?: number;
    trust?: number;
  }): { scores: typeof entity; overallScore: number } {
    const weights = {
      popularity: 0.15,
      quality: 0.2,
      security: 0.2,
      community: 0.1,
      maintenance: 0.15,
      documentation: 0.1,
      trust: 0.1,
    };

    let overallScore = 0;
    for (const [key, weight] of Object.entries(weights)) {
      const value = (entity as any)[key] ?? 0;
      overallScore += value * weight;
    }

    return {
      scores: entity,
      overallScore: Math.round(Math.min(100, Math.max(0, overallScore))),
    };
  }

  /**
   * Detect health issues across the ecosystem.
   * In production this would scan the DB for stale releases, broken URLs, etc.
   */
  static detectHealthIssues(entities: any[]): HealthIssue[] {
    const issues: HealthIssue[] = [];

    for (const entity of entities) {
      // Example: Flag entities with no documentation
      if (!entity.description || entity.description.length < 50) {
        issues.push({
          entityId: entity._id?.toString() || entity.id,
          entityType: entity.type || 'UNKNOWN',
          issue: 'MISSING_DOCS',
          severity: 'MEDIUM',
          description: `Entity "${entity.name || entity.title}" has insufficient documentation.`,
          suggestedAction: 'Add a comprehensive description, README, or usage guide.',
        });
      }

      // Example: Flag repos with no recent activity
      if (entity.lastCommitAt) {
        const daysSinceCommit =
          (Date.now() - new Date(entity.lastCommitAt).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceCommit > 180) {
          issues.push({
            entityId: entity._id?.toString() || entity.id,
            entityType: entity.type || 'REPOSITORY',
            issue: 'ABANDONED_REPO',
            severity: 'HIGH',
            description: `Repository "${entity.fullName || entity.name}" has not had a commit in ${Math.round(daysSinceCommit)} days.`,
            suggestedAction:
              'Verify if the project is still maintained. Consider archiving or marking as unmaintained.',
          });
        }
      }
    }

    return issues;
  }

  /**
   * Generate trend signals by comparing current vs previous metric snapshots.
   */
  static generateTrendScores(
    current: { id: string; type: string; metric: string; value: number }[],
    previous: Map<string, number>
  ): TrendSignal[] {
    return current.map((item) => {
      const prevValue = previous.get(`${item.id}-${item.metric}`) ?? item.value;
      const delta = item.value - prevValue;
      let direction: 'RISING' | 'STABLE' | 'DECLINING' = 'STABLE';
      if (delta > 0) direction = 'RISING';
      if (delta < 0) direction = 'DECLINING';

      return {
        entityId: item.id,
        entityType: item.type,
        metric: item.metric,
        previousValue: prevValue,
        currentValue: item.value,
        delta,
        direction,
      };
    });
  }
}
