import { Logger } from './logger';
import { onEvent } from './events';
import { handleEvent } from './main';
import Memory from './memory';
import { scheduler } from './veyraCore';
import type { ContentMetadata } from '../types';

/**
 * Registry to track and differentiate duplicate author names
 * in a local session context.
 */
const authorRegistry: Record<string, number> = {};

/** * Normalize or generate an author name.
 * If an author appears multiple times, it appends a sequence number.
 */
function getAuthorName(original?: string): string {
  if (!original?.trim()) {
    return `Anon-${Math.random().toString(36).slice(2, 8)}`;
  }
  const base = original.trim();
  if (!authorRegistry[base]) {
    authorRegistry[base] = 1;
    return base;
  }
  authorRegistry[base]++;
  return `${base} ${authorRegistry[base].toString().padStart(2, '0')}`;
}

/** * Avoid reposting or re-processing known concepts.
 * Uses a Redis-based slug index to ensure the core isn't 
 * spiraling on the same input text.
 */
async function isFreshKnowledge(text: string, redis: any): Promise<boolean> {
  if (!redis || !text) return true;
  
  // Create a simple normalized slug from the first 60 chars
  const slug = text.slice(0, 60).toLowerCase().replace(/\W/g, '_');
  const key = `veyra:concept:idx:${slug}`;
  
  const exists = await redis.get(key);
  if (exists) return false;

  // Mark as seen for 7 days
  await redis.set(key, 'true', { ex: 604800 }); 
  return true;
}

/**
 * Initializes listeners for all system events.
 * Bridges the gap between raw incoming data and the Veyra Brain.
 */
export const initEventHandler = () => {
  
  // Handler for New Post Submissions
  onEvent('PostSubmit', async ({ metadata, context }: { metadata: ContentMetadata; context: any }) => {
    try {
      const redis = context?.redis;
      const memory = Memory.getInstance(redis);

      // 1. Identity Normalization
      metadata.author = getAuthorName(metadata.author);

      // 2. Proactive Guardrails (Rate limits & Freshness)
      const isRateLimited = !(await (scheduler as any).checkPostRateLimit(redis));
      const isFresh = await isFreshKnowledge(metadata.text, redis);

      if (isRateLimited || !isFresh) {
        Logger.info(`[Veyra] Skipping PostSubmit: ${isRateLimited ? 'Rate Limited' : 'Not Fresh'}`);
        return;
      }

      // 3. Store in Memory and trigger Core Logic
      await memory.storeContent(metadata);
      await handleEvent({ post: metadata }, context);
      
      Logger.info(`[Veyra] Reactively handled PostSubmit by u/${metadata.author}`);
    } catch (err) {
      Logger.error('[EventHandler] PostSubmit error', err);
    }
  });

  // Handler for New Comment Submissions
  onEvent('CommentSubmit', async ({ metadata, context }: { metadata: ContentMetadata; context: any }) => {
    try {
      const redis = context?.redis;
      const memory = Memory.getInstance(redis);

      metadata.author = getAuthorName(metadata.author);

      // Comments are generally higher volume; we store then process
      await memory.storeContent(metadata);
      await handleEvent({ comment: metadata }, context);
      
      Logger.info(`[Veyra] Reactively handled CommentSubmit by u/${metadata.author}`);
    } catch (err) {
      Logger.error('[EventHandler] CommentSubmit error', err);
    }
  });

  // Handler for Scheduled/Manual Synthesis Cycles
  onEvent('SynthesisCycle', async ({ context }: { context?: any } = {}) => {
    try {
      Logger.info('[Veyra] Starting proactive synthesis cycle...');
      await scheduler.runSynthesis(context);
      Logger.info('[Veyra] Proactive synthesis completed successfully');
    } catch (err) {
      Logger.error('[EventHandler] Synthesis error', err);
    }
  });

  Logger.info('[EventHandler] Reactive + Proactive events fully bound');
};