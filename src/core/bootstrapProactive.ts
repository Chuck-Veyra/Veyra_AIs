import Memory from './memory';
import { initEventHandler } from './eventHandler';
import { defaultScheduler, Scheduler } from './veyraCore';

/**
 * Singleton-like exports for the core engine's stateful modules.
 */
export let memory: Memory;
export let scheduler: Scheduler;
let isInitialized = false;

/**
 * Initializes the Veyra Core modules with a proactive execution stance.
 * * @param redis - The Redis client instance used for the Identity's long-term and context memory.
 * * Steps:
 * 1. Guard against double initialization.
 * 2. Sets up the Memory singleton for prompt context and fact storage.
 * 3. Initializes the Scheduler for autonomous task management.
 * 4. Binds event handlers (Post, Comment, Synthesis).
 * 5. Triggers proactive background cycles.
 */
export const initializeCore = (redis: any) => {
  if (isInitialized) {
    console.warn('[Veyra:SKIP] Core already initialized.');
    return;
  }

  // 1. Initialize Memory singleton with Redis persistence
  memory = Memory.getInstance(redis);
  
  // 2. Configure the task scheduler
  scheduler = defaultScheduler();

  /**
   * 3. Initialize event handlers.
   * Connects logic to PostSubmit, CommentSubmit, and SynthesisCycle events.
   */
  initEventHandler(); 

  /**
   * 4. Start Proactive Cycles.
   * This signals the scheduler to begin background maintenance, 
   * trend analysis, and proactive content synthesis without waiting 
   * for external triggers.
   */
  scheduler.startProactiveCycles();

  isInitialized = true;
  console.log('[Veyra:READY] Core initialized: Proactive mode enabled.');
};