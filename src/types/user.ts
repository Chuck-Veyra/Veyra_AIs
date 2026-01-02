/**
 * User Management Types
 * Definitions for tracking user activity, contributions, and reputation levels.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Summary of a user's engagement within the platform.
 */
export interface UserContribution {
  username: string;
  contributionCount: number;
  highlightedContents: string[]; // IDs or snippets of top-performing content
  lastActive: number; // Unix timestamp
  tags?: string[]; // Badges like 'top-contributor' or 'helpful'
}

/**
 * Defines the tiered ranking system for user gamification.
 */
export type UserRank = 'novice' | 'regular' | 'expert' | 'legend';

/**
 * Comprehensive profile object for application state.
 */
export interface UserProfile extends UserContribution {
  id: string;
  avatarUrl?: string;
  rank: UserRank;
  reputationScore: number;
  preferences: UserPreferences;
}

/**
 * Local user settings for UI and automation.
 */
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  autoApproveThreshold: number; // Used in moderation logic
}

/**
 * Hook key definitions for User event registration.
 */
export const USER_HOOKS = {
  ON_USER_UPDATE: 'user:onUpdate',
  ON_RANK_UP: 'user:onRankUp',
  ON_CONTRIBUTION_ADDED: 'user:onContribution'
};