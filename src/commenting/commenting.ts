import { EventContext } from '@devvit/public-api';
import Memory, { ContentMetadata } from '../core/memory';
import { defaultCouncil, Council } from '../identity/council';
import { Logger } from './logger';
import { incrementComment, checkCommentThreshold, getCommentCount } from './accumulators';
import { MICRO } from './thresholds';
import { shouldComment } from './rules';

/**
 * Tracks timestamps of successful comments to enforce rate limits.
 */
const recentComments: number[] = [];

/**
 * Main orchestration function for evaluating and executing a comment reply.
 */
export async function commentThread(
  context: EventContext,
  metadata: ContentMetadata,
  memory: Memory,
  council: Council = defaultCouncil(),
  dryRun = false
) {
  // 1. Check with the "Council" (LLM/Identity layer) for a qualitative decision
  const decision = await council.decideAction(metadata);
  if (!decision.comment) {
    Logger.info(`[Commenting] Council declined comment on content ID ${metadata.id}`);
    return;
  }

  // 2. Check static heuristic rules (e.g., blocklists, locked threads)
  if (!shouldComment(metadata)) {
    Logger.info(`[Commenting] Rules prevent commenting on ${metadata.id}`);
    return;
  }

  // 3. Update global accumulators and check total session threshold
  incrementComment();
  if (!checkCommentThreshold(MICRO.defaultCommentThreshold)) {
    Logger.info(`[Commenting] Comment threshold not reached: ${getCommentCount()}/${MICRO.defaultCommentThreshold}`);
    return;
  }

  // 4. Enforce local temporal rate limit (Max Comments Per Hour)
  const now = Date.now();
  const oneHourAgo = now - 1000 * 60 * 60;
  
  // Clean up old timestamps and filter
  while (recentComments.length > 0 && recentComments[0] <= oneHourAgo) {
    recentComments.shift();
  }

  if (recentComments.length >= MICRO.maxCommentsPerHour) {
    Logger.info(`[Commenting] Rate limit: Max comments per hour reached (${MICRO.maxCommentsPerHour})`);
    return;
  }

  // 5. Construct the comment payload
  const commentText = `[Veyra reply] Response to "${metadata.text.slice(0, 50)}..."`;

  // 6. Handle Dry-Run or Execution
  if (dryRun) {
    Logger.info(`[Commenting] Dry-run: would comment on ${metadata.id} -> "${commentText}"`);
    return;
  }

  try {
    await context.reddit.replyComment(metadata.id, commentText);
    
    // Record success
    recentComments.push(now);
    Logger.info(`[Commenting] Successfully commented on ${metadata.id}`);
    
    // Update memory to track interaction
    await memory.recordInteraction(metadata.id, {
      type: 'comment',
      timestamp: now,
      text: commentText
    });
    
  } catch (error) {
    Logger.error(`[Commenting] Failed to reply to ${metadata.id}:`, error);
  }
}