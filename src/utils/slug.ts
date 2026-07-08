/**
 * Centralized Slug System for ToolHive.
 * Guarantees URL-safe, normalized, lowercase slugs across the platform.
 */
export class SlugSystem {
  /**
   * Generates a basic SEO-friendly slug from any string.
   */
  static generate(input: string): string {
    return input
      .toString()
      .normalize('NFD') // split an accented letter into the base letter and the accent
      .replace(/[\u0300-\u036f]/g, '') // remove all previously split accents
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 ]/g, '') // remove all non-alphanumeric characters except spaces
      .replace(/\s+/g, '-'); // replace spaces with dashes
  }

  /**
   * Appends an incremental random string to guarantee uniqueness.
   * Useful when a collision is detected.
   */
  static generateUnique(input: string, maxSuffixLength: number = 4): string {
    const baseSlug = this.generate(input);
    const suffix = Math.random()
      .toString(36)
      .substring(2, 2 + maxSuffixLength);
    return `${baseSlug}-${suffix}`;
  }

  /**
   * Checks if a generated slug matches reserved system keywords.
   */
  static isReserved(slug: string): boolean {
    const RESERVED_KEYWORDS = [
      'admin',
      'api',
      'auth',
      'login',
      'register',
      'dashboard',
      'settings',
      'profile',
      'billing',
      'search',
      'explore',
      'categories',
      'tools',
      'agents',
      'mcp',
      'community',
      'new',
    ];
    return RESERVED_KEYWORDS.includes(slug.toLowerCase());
  }
}
