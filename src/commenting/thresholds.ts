/**
 * Configuration for engagement thresholds and rate-limiting.
 * These values govern the frequency and density of automated interactions.
 */

export const MICRO = {
  /**
   * Minimum accumulation of "importance" or "relevance" score required 
   * to trigger an automated comment.
   */
  DEFAULT_COMMENT_THRESHOLD: 1,

  /**
   * Hard limit on the number of comments allowed globally per hour.
   * Prevents API throttling and bot-like spam patterns.
   */
  MAX_COMMENTS_PER_HOUR: 50,

  /**
   * Minimum delay (in seconds) between comments to the same user.
   */
  PER_USER_COOLDOWN_SEC: 3600,

  /**
   * Burst protection: maximum number of comments allowed in a 
   * rolling 5-minute window.
   */
  MAX_BURST_COUNT: 5,

  /**
   * Dynamic thresholds based on time or activity levels.
   */
  DYNAMIC_SCALING: {
    enabled: true,
    peakHoursBoost: 0.5, // Increase threshold during high-traffic times
    lowActivityThreshold: 0.8 // Lower requirements when the sub is quiet
  }
};

/**
 * Helper to calculate if the current rate is within limits.
 * This would typically be integrated with a Redis or in-memory counter.
 */
export function isWithinRateLimit(currentCount: number): boolean {
  return currentCount < MICRO.MAX_COMMENTS_PER_HOUR;
}