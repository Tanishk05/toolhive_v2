import crypto from 'crypto';

/**
 * Generates a deterministic SHA256 fingerprint for a tool based on core identity fields.
 * This prevents duplicate imports across different providers.
 */
export class ContentFingerprint {
  static generate(data: { name: string; website?: string }): string {
    const normalizedName = (data.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    let normalizedWebsite = (data.website || '').toLowerCase().trim();

    // Strip http(s) and trailing slashes for identical domain matching
    normalizedWebsite = normalizedWebsite.replace(/^https?:\/\//, '').replace(/\/$/, '');

    const payload = `${normalizedName}|${normalizedWebsite}`;

    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  /**
   * Compares two objects to see if their content hash has changed, useful for Incremental Syncs.
   */
  static generateContentHash(data: any): string {
    const stringified = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash('sha256').update(stringified).digest('hex');
  }
}
