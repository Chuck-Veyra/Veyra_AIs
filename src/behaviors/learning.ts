// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

// src/behaviors/learning.ts
import { ContentMetadata } from '../types';
import { Memory } from './../core/memory';
import { Logger } from './../logger';

export interface LearningOptions {
  minLength: number;
  maxMemoryItems: number;
  retainNovelty: boolean;
}

const defaultOptions: LearningOptions = {
  minLength: 20,
  maxMemoryItems: 1000,
  retainNovelty: true,
};

/**
 * The Learning class handles the ingestion of new content into the long-term memory
 * and manages the lifecycle (pruning) of stored data.
 */
export class Learning {
  private memory: Memory;
  private options: LearningOptions;

  constructor(memory: Memory, options?: Partial<LearningOptions>) {
    this.memory = memory;
    this.options = { ...defaultOptions, ...options };
  }

  /**
   * Processes new content for potential storage.
   */
  async learn(content: ContentMetadata): Promise<void> {
    // Check if content meets minimum complexity/length requirements
    if (!content.text || content.text.length < this.options.minLength) {
      Logger.info(`[Learning] Skipped short content ID ${content.id}`);
      return;
    }

    try {
      // Execute pre-learning hooks if registered
      const preHook = getHook('onPreLearn');
      if (preHook) await preHook(content);

      await this.memory.storeContent(content);
      Logger.info(`[Learning] Stored content ID ${content.id}`);

      // Execute post-learning hooks
      const postHook = getHook('onPostLearn');
      if (postHook) await postHook(content);

      await this.pruneIfNeeded();
    } catch (err) {
      Logger.error(`[Learning] Failed on content ID ${content.id}: ${err}`);
    }
  }

  /**
   * Ensures the memory footprint remains within the configured maxMemoryItems limit.
   */
  private async pruneIfNeeded(): Promise<void> {
    const ids = await this.memory.listContentIds();
    if (ids.length <= this.options.maxMemoryItems) return;

    const excess = ids.length - this.options.maxMemoryItems;
    const toRemove = ids.slice(0, excess); // FIFO pruning strategy (oldest first)

    Logger.info(`[Learning] Memory limit reached. Pruning ${excess} items.`);

    for (const id of toRemove) {
      try {
        await this.memory.removeContent(id);
        Logger.info(`[Learning] Pruned content ID ${id}`);
      } catch (err) {
        Logger.warn(`[Learning] Failed to prune ID ${id}: ${err}`);
      }
    }
  }
}

// Global instance for shared state across the engine
let learningInstance: Learning | null = null;

export const defaultLearning = (memory: Memory) => {
  if (!learningInstance) {
    learningInstance = new Learning(memory);
  }
  return learningInstance;
};

export default Learning;

/**
 * Initializes the learning behavior module.
 * Injects hooks into the global hook registry.
 */
export function init(memory: Memory) {
  Logger.info('[Learning] Initializing module...');
  
  const instance = defaultLearning(memory);
  
  // Register the primary learn function as a global hook
  registerHook('executeLearn', (content: ContentMetadata) => instance.learn(content));
  
  Logger.info('[Learning] Instance ready and hooks registered.');
}