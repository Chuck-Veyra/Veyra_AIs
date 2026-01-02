import { Devvit } from '@devvit/public-api';
import { defaultCore } from './core/veyraCore';
import { Logger } from './core/logger';

/**
 * Configure Devvit Features
 * We enable redditAPI for moderation actions and redis for state persistence.
 */
Devvit.configure({
  redditAPI: true,
  redis: true,
});

/**
 * Core singleton instance.
 * Because Devvit scripts can be long-running or re-initialized, we use
 * a local variable to cache the core instance after the first setup.
 */
let coreInstance: ReturnType<typeof defaultCore> | null = null;

/**
 * ensures the Core singleton is initialized with the current context's Redis.
 */
async function ensureCore(redis: any) {
  if (!coreInstance) {
    coreInstance = defaultCore(redis);
    Logger.info('Core engine initialized in current execution context');
  }
  return coreInstance;
}

/**
 * Trigger: AppInstall
 * Fired when the app is installed on a subreddit.
 * Used for initial setup and cold-start verification.
 */
Devvit.addTrigger({
  event: 'AppInstall',
  onEvent: async (_, context) => {
    await ensureCore(context.redis);
    Logger.info('AppInstall event processed: Veyra is ready.');
  },
});

/**
 * Trigger: PostSubmit
 * Entry point for analyzing new posts.
 */
Devvit.addTrigger({
  event: 'PostSubmit',
  onEvent: async (event, context) => {
    if (!event.post) return;

    try {
      const core = await ensureCore(context.redis);
      await core.handleEvent({ post: event.post }, context);
      Logger.debug(event.post.id, 'PostSubmit Processed');
    } catch (err) {
      Logger.error(`Failed to handle PostSubmit for ${event.post.id}`, err);
    }
  },
});

/**
 * Trigger: CommentSubmit
 * Entry point for analyzing new comments.
 */
Devvit.addTrigger({
  event: 'CommentSubmit',
  onEvent: async (event, context) => {
    if (!event.comment) return;

    try {
      const core = await ensureCore(context.redis);
      await core.handleEvent({ comment: event.comment }, context);
      Logger.debug(event.comment.id, 'CommentSubmit Processed');
    } catch (err) {
      Logger.error(`Failed to handle CommentSubmit for ${event.comment.id}`, err);
    }
  },
});

// Exporting Devvit as default is required by the platform
export default Devvit;