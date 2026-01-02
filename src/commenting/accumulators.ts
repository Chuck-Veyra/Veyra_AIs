/**
 * src/commenting/accumulators.ts
 * Manages the state of comment tracking for the agent.
 */

let commentCount = 0;

/**
 * Increments the global comment counter.
 * @returns The new comment count.
 */
export function incrementComment(): number {
  commentCount += 1;
  return commentCount;
}

/**
 * Checks if the number of comments made has reached or exceeded a specific limit.
 * @param threshold The number of comments to check against.
 * @returns True if the threshold is met.
 */
export function checkCommentThreshold(threshold: number): boolean {
  return commentCount >= threshold;
}

/**
 * Retrieves the current total number of comments processed.
 */
export function getCommentCount(): number {
  return commentCount;
}

/**
 * Resets the comment counter to zero. 
 * Useful for session-based tracking or batch processing.
 */
export function resetCommentCount(): void {
  commentCount = 0;
}