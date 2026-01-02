import Memory from './memory';
import { initEventHandler } from './eventHandler';
import { defaultScheduler, Scheduler } from './veyraCore';

/**
 * Singleton-like exports for the core engine's stateful modules.
 */
export let memory: Memory;
export let scheduler: Scheduler;

/**
 * Initializes the Veyra Core modules and connects to data persistence.
 * * @param redis - The Redis client instance used for the Identity's long-term and context memory.
 * * Steps:
 * 1. Sets up the Memory singleton for prompt context and fact storage.
 * 2. Initializes the Scheduler for autonomous task management (like Synthesis cycles).
 * 3. Binds event handlers for interactions (Posts, Comments, and internal cycles).
 */
export const initializeCore = (redis: any) => {
  // Initialize the singleton memory instance with the provided Redis client
  memory = Memory.getInstance(redis);
  
  // Configure the default task scheduler for background processing
  scheduler = defaultScheduler();

  /**
   * Initialize event handlers.
   * This links core logic to the following events:
   * - PostSubmit: Handling new content creation.
   * - CommentSubmit: Managing interactive dialogue.
   * - SynthesisCycle: Internal logic for summarizing or distilling memory.
   */
  initEventHandler(); 

  console.log('[Veyra:READY] Core initialized: memory architecture and task scheduler are active.');
};