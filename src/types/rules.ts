/**
 * Rules System Types
 * Definitions for behavioral constraints, personality traits, and engagement limits.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Core personality and engagement parameters that drive decision making.
 */
export interface EngagementRules {
  noveltyThreshold: number;   // 0-1: How unique content must be to trigger interaction
  postRateLimit: number;      // Max posts/comments per hour
  replyDepthLimit: number;    // Max reply chain depth before stopping
  synthesisChance: number;    // 0-1: Probability of combining multiple memories into one post
  patience: number;           // 0-1: Willingness to wait for more data before acting
  curiosity: number;          // 0-1: Likelihood of asking follow-up questions
  humor: number;              // 0-1: Weight given to witty or non-serious responses
  verbosity: number;          // 0-1: Preferred length and detail of content
}

/**
 * Specific constraints or requirements for a target community.
 */
export interface SubredditRule {
  id: string;
  type: 'blacklist' | 'whitelist' | 'format' | 'requirement';
  pattern: string;            // Regex or keyword pattern
  description: string;
  isMandatory: boolean;
}

/**
 * A combined set of global behaviors and community-specific constraints.
 */
export interface RuleSet {
  global: EngagementRules;
  overrides: Record<string, Partial<EngagementRules>>; // Keyed by subreddit name
  communityRules: Record<string, SubredditRule[]>;
  lastUpdated: number;
}

/**
 * Evaluation result determining if a potential action complies with the rules.
 */
export interface RuleCompliance {
  allowed: boolean;
  reason?: string;
  suggestedBackoffMs?: number;
  modifiedPayload?: any; // e.g., truncated text if verbosity was too high
}