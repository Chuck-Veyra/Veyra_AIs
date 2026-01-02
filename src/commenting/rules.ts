import { ContentMetadata } from '../core/memory';
import { Logger } from './logger';

/**
 * Configuration for automated commenting behavior.
 */
const RULES_CONFIG = {
  MIN_TEXT_LENGTH: 30,
  MAX_TEXT_LENGTH: 5000,
  BLOCKED_USERS: ['AutoModerator', 'RedditFeedback', 'reddit'],
  BANNED_SUBREDDITS: ['test', 'spam', 'memes'],
  KEYWORDS_TO_IGNORE: ['[removed]', '[deleted]', 'unsubscribed'],
};

/**
 * Evaluates whether a piece of content meets the criteria for an automated response.
 * @param metadata The metadata of the post or comment to evaluate.
 * @returns boolean indicating if the bot should proceed with commenting.
 */
export function shouldComment(metadata: ContentMetadata): boolean {
  const { text, author, subreddit, score } = metadata;

  // 1. Length Validation
  if (text.length < RULES_CONFIG.MIN_TEXT_LENGTH) {
    Logger.info(`Skipping: Content too short (${text.length} chars).`);
    return false;
  }

  if (text.length > RULES_CONFIG.MAX_TEXT_LENGTH) {
    Logger.info(`Skipping: Content too long (${text.length} chars).`);
    return false;
  }

  // 2. User Blacklist
  if (RULES_CONFIG.BLOCKED_USERS.some(u => u.toLowerCase() === author.toLowerCase())) {
    Logger.info(`Skipping: Author "${author}" is on the blocked list.`);
    return false;
  }

  // 3. Subreddit Restrictions
  if (subreddit && RULES_CONFIG.BANNED_SUBREDDITS.includes(subreddit.toLowerCase())) {
    Logger.warn(`Skipping: Subreddit "r/${subreddit}" is restricted.`);
    return false;
  }

  // 4. Content Integrity (Ignore deleted or removed content)
  if (RULES_CONFIG.KEYWORDS_TO_IGNORE.some(keyword => text.includes(keyword))) {
    Logger.info(`Skipping: Content contains ignored keywords (e.g., [removed]).`);
    return false;
  }

  // 5. Engagement Check (Optional: Don't dogpile heavily downvoted content)
  if (score !== undefined && score < -5) {
    Logger.info(`Skipping: Content has a low score (${score}).`);
    return false;
  }

  Logger.info(`Validation passed for content by u/${author} in r/${subreddit}.`);
  return true;
}