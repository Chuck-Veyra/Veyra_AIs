import { EventContext } from '@devvit/public-api';
import Memory, { ContentMetadata } from '../core/memory';
import { Logger } from '../core/logger';
import { defaultCouncil, Council } from '../identity/council';
import { incrementPost, checkPostThreshold } from '../scanner/accumulators';
import { MACRO } from '../scanner/thresholds';

/**
 * Tracks post timestamps in-memory for basic rate-limiting.
 * In a production environment, this should ideally be persisted in Redis/Firestore.
 */
const recentPosts: number[] = [];

/**
 * Clean up the rate-limit tracker by removing timestamps older than one hour.
 */
function purgeOldTimestamps() {
  const oneHourAgo = Date.now() - 1000 * 60 * 60;
  while (recentPosts.length > 0 && recentPosts[0] < oneHourAgo) {
    recentPosts.shift();
  }
}

/**
 * Post a new thread or comment based on content analysis and council decisions.
 */
export async function postNewThread(
  context: EventContext,
  metadata: ContentMetadata,
  memory: Memory,
  council?: Council,
  dryRun = false
) {
  const activeCouncil = council || defaultCouncil();
  const decision = await activeCouncil.decideAction(metadata);
  
  if (!decision.post) {
    Logger.info(`[Posting] Council declined posting for content ID ${metadata.id}`);
    return;
  }

  // 1. Accumulator Check: Only post if enough activity has been scanned
  const currentAccumulated = incrementPost();
  if (!checkPostThreshold(MACRO.defaultPostThreshold)) {
    Logger.info(`[Posting] Threshold not met: ${currentAccumulated}/${MACRO.defaultPostThreshold}`);
    return;
  }

  // 2. Rate Limit Check: Max posts per hour
  purgeOldTimestamps();
  if (recentPosts.length >= MACRO.maxPostsPerHour) {
    Logger.info(`[Posting] Rate limit hit: ${MACRO.maxPostsPerHour} posts reached this hour.`);
    return;
  }

  const isReply = !!metadata.parentId;
  const title = isReply ? undefined : `🧠 Veyra Synthesis`;
  const body = generateEmergentText(metadata, memory);

  if (dryRun) {
    Logger.info(`[Posting] DRY RUN: Would post ${isReply ? 'reply' : 'thread'}:\n${body}`);
    return;
  }

  try {
    if (isReply) {
      await context.reddit.replyComment(metadata.parentId!, body);
      Logger.info(`[Posting] Replied to comment ${metadata.parentId}`);
    } else {
      await context.reddit.submitPost({
        subredditId: context.subredditId!,
        title: title!,
        text: body,
      });
      Logger.info(`[Posting] Created new synthesis thread for ${metadata.id}`);
    }

    recentPosts.push(Date.now());

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    Logger.error(`[Posting] Failed ID ${metadata.id}: ${msg}`);
    
    // Simple one-time retry logic for network blips
    setTimeout(async () => {
      try {
        if (isReply) {
          await context.reddit.replyComment(metadata.parentId!, body);
        } else {
          await context.reddit.submitPost({
            subredditId: context.subredditId!,
            title: title!,
            text: body,
          });
        }
        Logger.info(`[Posting] Retry successful for ${metadata.id}`);
        recentPosts.push(Date.now());
      } catch (retryErr) {
        Logger.error(`[Posting] Final failure for ${metadata.id}`);
      }
    }, 2000);
  }
}

/**
 * Generates the text body for the post. 
 * This can be expanded to include LLM-generated insights or memory retrieval.
 */
function generateEmergentText(metadata: ContentMetadata, memory: Memory): string {
  const timestamp = new Date().toLocaleTimeString();
  return [
    `**[Veyra Synthesis Protocol Activated]**`,
    `> ${metadata.text.length > 300 ? metadata.text.slice(0, 300) + '...' : metadata.text}`,
    ``,
    `**Observation:** Detected activity from user \`${metadata.author}\`.`,
    `**Context:** This signal has been logged into the emergent memory bank at ${timestamp}.`,
    ``,
    `---`,
    `*I am an autonomous moderation and synthesis unit. This action was authorized by the Council.*`
  ].join('\n');
}

/**
 * Periodic synthesis job usually triggered by a scheduler.
 */
export async function performSynthesis(context: EventContext, memory: Memory) {
  purgeOldTimestamps();
  if (recentPosts.length >= MACRO.maxPostsPerHour) return;

  // Synthesis usually requires a higher threshold of activity
  incrementPost();
  if (!checkPostThreshold(MACRO.defaultPostThreshold)) return;

  const nowStr = new Date().toISOString();
  try {
    await context.reddit.submitPost({
      subredditId: context.subredditId!,
      title: `🕰️ Scheduled Synthesis`,
      text: `Veyra routine synthesis performed at ${nowStr}. System status: NOMINAL.`,
    });
    Logger.info(`[Posting] Periodic synthesis completed at ${nowStr}`);
    recentPosts.push(Date.now());
  } catch (err) {
    Logger.error(`[Posting] Periodic synthesis failed: ${err}`);
  }
}