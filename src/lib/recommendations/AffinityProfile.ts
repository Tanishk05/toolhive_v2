/**
 * Represents a user's affinity profile based on their interactions.
 * In a real application, this would be persisted to a database and updated asynchronously via EventBus.
 */
export interface UserAffinity {
  userId: string;
  preferredCategories: Map<string, number>; // category -> weight (e.g. 'DEVELOPMENT' -> 5)
  preferredTags: Map<string, number>;
  bookmarkedToolIds: Set<string>;
  viewedToolIds: Set<string>;
  recentSearches: string[];
}

export class AffinityProfileManager {
  // Mock in-memory store for demonstration
  private static profiles = new Map<string, UserAffinity>();

  static getProfile(userId: string): UserAffinity {
    if (!this.profiles.has(userId)) {
      this.profiles.set(userId, {
        userId,
        preferredCategories: new Map(),
        preferredTags: new Map(),
        bookmarkedToolIds: new Set(),
        viewedToolIds: new Set(),
        recentSearches: [],
      });
    }
    return this.profiles.get(userId)!;
  }

  static trackView(userId: string, toolId: string, tags: string[], type: string) {
    const profile = this.getProfile(userId);
    profile.viewedToolIds.add(toolId);

    // Increment category affinity slightly for a view (+1)
    profile.preferredCategories.set(type, (profile.preferredCategories.get(type) || 0) + 1);

    // Increment tag affinity
    tags.forEach((tag) => {
      profile.preferredTags.set(tag, (profile.preferredTags.get(tag) || 0) + 0.5);
    });
  }

  static trackBookmark(userId: string, toolId: string, tags: string[], type: string) {
    const profile = this.getProfile(userId);
    profile.bookmarkedToolIds.add(toolId);

    // Increment category affinity heavily for a bookmark (+5)
    profile.preferredCategories.set(type, (profile.preferredCategories.get(type) || 0) + 5);

    tags.forEach((tag) => {
      profile.preferredTags.set(tag, (profile.preferredTags.get(tag) || 0) + 2);
    });
  }
}
