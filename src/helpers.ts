import { EventContext, TriggerContext } from '@devvit/public-api';
import { Logger } from './logger';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Validates if the bot is allowed to post based on a sliding hour window.
 * Uses Redis to track execution counts.
 */
export async function checkRateLimit(context: EventContext | TriggerContext): Promise<boolean> {
  const limit = (await context.settings.get<number>('postRateLimit')) || 5;
  const currentHour = Math.floor(Date.now() / 3600000);
  const rateKey = `veyra:rate_limit:${currentHour}`;

  try {
    // Increment and set expiry in one flow
    const count = await context.redis.incrBy(rateKey, 1);
    
    // Set expiry only on first increment
    if (count === 1) {
      await context.redis.expire(rateKey, 3600);
    }

    if (count > limit) {
      Logger.info(`[RateLimit] Threshold exceeded: ${count}/${limit}`);
      return false;
    }
    
    return true;
  } catch (error) {
    Logger.error(`[RateLimit] Check failed, defaulting to block: ${error}`);
    return false;
  }
}

/**
 * Resolves the target subreddit name.
 * Prioritizes 'testSubreddit' setting if populated, otherwise detects from context.
 */
export async function getSubredditName(context: EventContext | TriggerContext): Promise<string> {
  const testSub = await context.settings.get<string>('testSubreddit');
  if (testSub && testSub.trim() !== "") {
    return testSub.replace('r/', '');
  }

  // Handle various context shapes (Triggers vs Actions)
  const subreddit = await context.reddit.getCurrentSubreddit();
  return subreddit.name;
}

/**
 * Utility to format time differences for logs/UI
 */
export function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h`;
}

export function init(...args: any[]) { 
  console.log('[Helpers] Utility modules online.'); 
}