import { Devvit } from '@devvit/public-api';
import { getOrInitMemory as getMemory } from './memoryBridge';
import { Logger } from '../logger';
import { setupAssistantMenu } from '../assistant';

/** * Initializes automatic post handling.
 * Listens for new posts and automatically triggers the connection discovery engine.
 */
export function initPostHooks() {
  const { findConnections } = setupAssistantMenu();

  Devvit.addTrigger({
    event: 'PostCreate',
    onEvent: async (event, context) => {
      // Initialize memory with the current context's Redis client
      const memory = getMemory(context.redis);
      
      if (!memory) {
        Logger.warn('[PostHooks] Memory initialization failed, skipping auto-discovery');
        return;
      }

      const postId = event.post?.id;
      const authorId = event.author?.id;

      if (!postId) {
        Logger.warn('[PostHooks] No postId found in event');
        return;
      }

      try {
        Logger.info(`[PostHooks] Triggering auto-discovery for new post: ${postId}`);
        
        // Execute connection discovery
        // Passing 'true' for the third argument to signal background/silent execution
        const connections = await findConnections({ postId, authorId }, {}, true);
        
        Logger.info(`[PostHooks] Auto connections for post ${postId} processed successfully.`);
      } catch (err) {
        Logger.error(`[PostHooks] Error in auto-findConnections for ${postId}:`, err);
      }
    },
  });
}