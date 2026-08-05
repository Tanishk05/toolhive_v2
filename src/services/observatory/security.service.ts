// src/services/observatory/security.service.ts
// Fetches security advisories from GitHub Advisories API, OSV.dev, and internal DB.

import { connectToDatabase } from '@/lib/db/mongoose';
import { SecurityAdvisory } from '@/models/SecurityAdvisory';
import type { SecurityAlert } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:security';
const CACHE_TTL = 600; // 10 minutes

export class SecurityService {
  static async getAdvisories(limit = 10): Promise<SecurityAlert[]> {
    const cacheKey = `${CACHE_KEY}:${limit}`;
    const cached = await getCache<SecurityAlert[]>(cacheKey);
    if (cached) return cached;

    const [ghAdvisories, osvAdvisories, internalAdvisories] = await Promise.all([
      this.fetchFromGitHub(limit),
      this.fetchFromOSV(limit),
      this.fetchFromDB(limit),
    ]);

    // Merge and deduplicate by CVE ID (prefer GitHub data as it's richer)
    const seen = new Set<string>();
    const merged: SecurityAlert[] = [];

    for (const adv of [...ghAdvisories, ...osvAdvisories, ...internalAdvisories]) {
      const key = adv.cveId || adv.ghsaId || adv.id;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(adv);
      }
    }

    // Sort by severity (CRITICAL first) then by date
    const severityOrder: Record<string, number> = {
      CRITICAL: 0,
      HIGH: 1,
      MEDIUM: 2,
      LOW: 3,
    };
    merged.sort((a, b) => {
      const sevDiff = (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4);
      if (sevDiff !== 0) return sevDiff;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

    const result = merged.slice(0, limit);
    if (result.length > 0) {
      await setCache(cacheKey, result, CACHE_TTL);
    }

    return result;
  }

  private static async fetchFromGitHub(limit: number): Promise<SecurityAlert[]> {
    try {
      const token = process.env.GITHUB_TOKEN;
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(
        `https://api.github.com/advisories?type=reviewed&ecosystem=npm,pip&per_page=${limit}&sort=published&direction=desc`,
        { headers, signal: AbortSignal.timeout(10000) }
      );

      if (!response.ok) {
        logger.warn('GitHub Advisories API returned non-OK', { status: response.status });
        return [];
      }

      const advisories = await response.json();

      return (advisories || []).map((a: any) => ({
        id: a.ghsa_id || String(Math.random()),
        cveId: a.cve_id || undefined,
        ghsaId: a.ghsa_id || undefined,
        title: a.summary || a.ghsa_id || 'Unknown Advisory',
        description: a.description || '',
        severity: (a.severity || 'MEDIUM').toUpperCase() as SecurityAlert['severity'],
        cvssScore: a.cvss?.score || undefined,
        affectedPackages: (a.vulnerabilities || []).map((v: any) => ({
          ecosystem: v.package?.ecosystem || 'unknown',
          name: v.package?.name || 'unknown',
          vulnerableVersions: v.vulnerable_version_range || undefined,
          patchedVersions: v.patched_versions || v.first_patched_version?.identifier || undefined,
        })),
        patchAvailable: (a.vulnerabilities || []).some(
          (v: any) => v.patched_versions || v.first_patched_version
        ),
        publishedAt: a.published_at || new Date().toISOString(),
        updatedAt: a.updated_at || undefined,
        source: 'github' as const,
        references: (a.references || [])
          .map((r: any) => (typeof r === 'string' ? r : r.url))
          .filter(Boolean),
      }));
    } catch (error) {
      logger.error('SecurityService.fetchFromGitHub failed', error);
      return [];
    }
  }

  private static async fetchFromOSV(limit: number): Promise<SecurityAlert[]> {
    try {
      // Query OSV.dev for recent AI-related package vulnerabilities
      const response = await fetch('https://api.osv.dev/v1/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package: { ecosystem: 'PyPI', name: 'transformers' },
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) return [];

      const data = await response.json();
      const vulns = (data.vulns || []).slice(0, limit);

      return vulns.map((v: any) => ({
        id: v.id || String(Math.random()),
        cveId: (v.aliases || []).find((a: string) => a.startsWith('CVE-')) || undefined,
        ghsaId: (v.aliases || []).find((a: string) => a.startsWith('GHSA-')) || undefined,
        title: v.summary || v.id || 'Unknown',
        description: v.details || '',
        severity: this.mapOSVSeverity(v.database_specific?.severity || v.severity?.[0]?.score),
        cvssScore: v.severity?.[0]?.score || undefined,
        affectedPackages: (v.affected || []).map((a: any) => ({
          ecosystem: a.package?.ecosystem || 'unknown',
          name: a.package?.name || 'unknown',
          vulnerableVersions:
            a.ranges
              ?.map((r: any) => r.events?.map((e: any) => e.introduced || e.fixed).join(' - '))
              .join(', ') || undefined,
          patchedVersions: undefined,
        })),
        patchAvailable: false,
        publishedAt: v.published || new Date().toISOString(),
        updatedAt: v.modified || undefined,
        source: 'osv' as const,
        references: (v.references || []).map((r: any) => r.url).filter(Boolean),
      }));
    } catch (error) {
      logger.error('SecurityService.fetchFromOSV failed', error);
      return [];
    }
  }

  private static async fetchFromDB(limit: number): Promise<SecurityAlert[]> {
    try {
      await connectToDatabase();

      const advisories = await SecurityAdvisory.find({ status: 'ACTIVE' })
        .sort({ publishedAt: -1 })
        .limit(limit)
        .lean();

      return advisories.map((a: any) => ({
        id: String(a._id),
        cveId: a.cveId || undefined,
        ghsaId: undefined,
        title: a.title,
        description: a.description,
        severity: a.severity,
        cvssScore: undefined,
        affectedPackages: (a.affectedEntities || []).map((e: any) => ({
          ecosystem: e.type || 'unknown',
          name: e.name || 'unknown',
          vulnerableVersions: undefined,
          patchedVersions: undefined,
        })),
        patchAvailable: !!a.patchUrl,
        publishedAt: new Date(a.publishedAt).toISOString(),
        updatedAt: a.updatedAt ? new Date(a.updatedAt).toISOString() : undefined,
        source: 'internal' as const,
        references: a.referenceUrls || [],
      }));
    } catch (error) {
      logger.error('SecurityService.fetchFromDB failed', error);
      return [];
    }
  }

  private static mapOSVSeverity(score?: number): SecurityAlert['severity'] {
    if (!score) return 'MEDIUM';
    if (score >= 9.0) return 'CRITICAL';
    if (score >= 7.0) return 'HIGH';
    if (score >= 4.0) return 'MEDIUM';
    return 'LOW';
  }
}
