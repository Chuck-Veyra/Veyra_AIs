import { Devvit } from '@devvit/public-api';
import { emitEvent } from './core/events.js';
import { initEventHandler } from './core/eventHandler.js';
import { Logger } from './core/logger.js';
import type { ContentMetadata } from './types.js';
import { getOrInitMemory } from './identity/memoryBridge.js';

// Configure Devvit environment with necessary plugins
Devvit.configure({
  redditAPI: true,
  redis: true,
});

/**
 * Initialize the event handlers. 
 * This sets up the internal listeners for custom events like 'SynthesisCycle'.
 */
initEventHandler();

// === POST SUBMIT TRIGGER ===
// Listens for new posts and captures metadata for processing
Devvit.addTrigger({
  event: 'PostSubmit',
  async onEvent(event, context) {
    if (!event.post) return;

    const memory = getOrInitMemory(context.redis);

    const metadata: ContentMetadata = {
      id: event.post.id,
      author: event.post.authorName ?? 'unknown',
      text: (event.post.selftext || '').trim(),
      createdAt: Date.now(),
    };

    Logger.info(`[Veyra] PostSubmit: ${metadata.id} by u/${metadata.author}`);
    
    // Bridge the Reddit event into the internal event system
    await emitEvent('PostSubmit', { metadata, context, memory });
  },
});

// === COMMENT SUBMIT TRIGGER ===
// Listens for new comments and identifies parent-child relationships
Devvit.addTrigger({
  event: 'CommentSubmit',
  async onEvent(event, context) {
    if (!event.comment) return;

    const memory = getOrInitMemory(context.redis);

    const metadata: ContentMetadata = {
      id: event.comment.id,
      author: event.comment.authorName ?? 'unknown',
      text: event.comment.body.trim(),
      parentId: event.comment.parentId,
      createdAt: Date.now(),
    };

    Logger.info(`[Veyra] CommentSubmit: ${metadata.id} by u/${metadata.author}`);
    
    // Bridge the Reddit event into the internal event system
    await emitEvent('CommentSubmit', { metadata, context, memory });
  },
});

// === PROACTIVE SYNTHESIS SCHEDULER ===
// Runs a periodic job to perform background maintenance or synthesis tasks
Devvit.addSchedulerJob({
  name: 'veyra-synthesis-cycle',
  cron: '0 */6 * * *', // Every 6 hours
  async onRun(_, context) {
    const memory = getOrInitMemory(context.redis);
    Logger.info('[Scheduler] Initiating proactive synthesis cycle');
    
    // Trigger the internal synthesis event
    await emitEvent('SynthesisCycle', { context, memory });
  },
});

Logger.info('[Veyra] Substrate fully active — reactive + proactive modes enabled');

export default Devvit;