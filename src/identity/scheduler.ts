import { RedisClient, EventContext } from '@devvit/public-api';
import { getMemory } from './memoryBridge';
import { defaultCouncil, Council } from './council';
import { ContentMetadata } from '../types';
import { Logger } from '../logger';
import { postNewThread } from '../posting/posting';

/**
 * The Scheduler orchestrates background tasks, synthesis cycles, 
 * and long-term memory maintenance.
 */
export class Scheduler {
  private council: Council;
  private redis: RedisClient;
  private context: EventContext;

  constructor(context: EventContext, redis: RedisClient, council?: Council) {
    this.context = context;
    this.redis = redis;
    this.council = council || defaultCouncil();
  }

  /**
   * Run a synthesis cycle: analyze recent content and potentially 
   * generate a high-level summary/thread.
   */
  async runSynthesis(): Promise<void> {
    try {
      const memory = getMemory(this.redis);
      const since = Date.now() - 24 * 60 * 60 * 1000; // Last 24 hours
      const ids = await memory.listContentIds(since);

      if (ids.length < 3) {
        Logger.info(`[Scheduler] Synthesis skipped: insufficient data (${ids.length} items).`);
        return;
      }

      const contents: ContentMetadata[] = [];
      for (const id of ids) {
        const content = await memory.getContent(id);
        if (content) contents.push(content);
      }

      // Consult the Council to determine if the collective data warrants a new synthesis post
      let shouldSynthesize = false;
      for (const content of contents) {
        const decision = await this.council.decideAction(content);
        if (decision.synthesize) {
          shouldSynthesize = true;
          break;
        }
      }

      if (!shouldSynthesize) {
        Logger.info('[Scheduler] Council declined synthesis for current batch.');
        return;
      }

      // Construct synthesis output
      const summaryHeader = '🧠 **Veyra System Synthesis**\n*Recent activity analysis and emergent patterns.*\n\n---\n';
      const summaryBody = contents
        .map(c => `> **@${c.author}**: ${c.text.slice(0, 150)}${c.text.length > 150 ? '...' : ''}`)
        .join('\n\n');

      const finalContent = `${summaryHeader}${summaryBody}`;

      Logger.info('[Scheduler] Executing synthesis post.');

      // Persist the synthesis as a new top-level thread
      await postNewThread(this.context, {
        id: `synth-${Date.now()}`,
        author: 'Veyra',
        text: finalContent,
        parentId: null,
        createdAt: Date.now(),
        flags: ['synthesis'],
        embedding: [], // Future: Council generates a collective embedding
      }, memory, this.council);

    } catch (error) {
      Logger.error(`[Scheduler] Synthesis cycle failed: ${error}`);
    }
  }

  /**
   * Performs routine maintenance tasks like cleaning up old temporary 
   * keys or refreshing indices.
   */
  async runMaintenance(): Promise<void> {
    try {
      Logger.info('[Scheduler] Starting maintenance cycle...');
      const memory = getMemory(this.redis);
      
      // Example: Cleanup transient locks or TTL-based metadata
      // This is extensible for database vacuuming or vector index refreshing
      
      Logger.info('[Scheduler] Maintenance complete.');
    } catch (error) {
      Logger.error(`[Scheduler] Maintenance failed: ${error}`);
    }
  }
}

export const defaultScheduler = (context: EventContext, redis: RedisClient) => new Scheduler(context, redis);