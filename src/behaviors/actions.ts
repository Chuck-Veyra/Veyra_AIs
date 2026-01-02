import { EventContext } from '@devvit/public-api';
import { Memory } from './../core/memory';
import { ContentMetadata } from '../types';
import { Logger } from './../logger';
import { defaultLearning, Learning } from './learning';
import { Council, ActionDecision } from './../identity/council';
import { defaultScheduler, Scheduler } from './../identity/scheduler';
import { handleNuke, handleNukePost } from '../nuke';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

export class Actions {
  private context: EventContext;
  private memory: Memory;
  private learning: Learning;
  private council: Council;

  constructor(context: EventContext, memory: Memory, council: Council, learning?: Learning) {
    this.context = context;
    this.memory = memory;
    this.council = council;
    this.learning = learning || defaultLearning(memory);
  }

  /**
   * Main executor for incoming content.
   * Processes learning, consults the council, and executes resulting decisions.
   */
  async handleContent(content: ContentMetadata) {
    try {
      // 1. Ingest information into long-term memory
      await this.learning.learn(content);

      // 2. Consult the internal council for a behavioral decision
      const decision: ActionDecision = await this.council.decideAction(content);

      // 3. Execution Pipeline
      const executionTasks: Promise<any>[] = [];

      if (decision.reply && decision.responseBody) {
        executionTasks.push(this.safeReply(content, decision.responseBody));
      }

      if (decision.post) {
        executionTasks.push(this.safePost(content));
      }

      if (decision.synthesize) {
        executionTasks.push(this.safeSynthesize());
      }

      // 4. Moderation / Nuke Logic
      if (decision.modAction) {
        executionTasks.push(this.executeModAction(content, decision));
      }

      await Promise.all(executionTasks);
      Logger.info(`[Actions] Completed pipeline for ${content.id}`);
    } catch (err) {
      Logger.error(`[Actions] Critical failure handling ${content.id}: ${err}`);
    }
  }

  private async safeReply(content: ContentMetadata, text: string) {
    try {
      await this.context.reddit.submitComment({
        id: content.id,
        text: text,
      });
      Logger.info(`[Actions] Replied to @${content.author} on ${content.id}`);
    } catch (err) {
      Logger.warn(`[Actions] Reply failed for ${content.id}: ${err}`);
    }
  }

  private async safePost(content: ContentMetadata) {
    try {
      const subredditName = await this.getSubredditName();
      const title = content.title || "Veyra Insight";
      
      await this.context.reddit.submitPost({
        subredditName: subredditName,
        title: title,
        text: content.text,
      });
      Logger.info(`[Actions] New post submitted to r/${subredditName}`);
    } catch (err) {
      Logger.warn(`[Actions] Submission failed: ${err}`);
    }
  }

  private async executeModAction(content: ContentMetadata, decision: ActionDecision) {
    const isPost = content.id.startsWith('t3_');
    const params = {
      commentId: !isPost ? content.id : undefined,
      postId: isPost ? content.id : undefined,
      remove: decision.modAction === 'remove' || decision.modAction === 'nuke',
      lock: decision.modAction === 'lock' || decision.modAction === 'nuke',
      skipDistinguished: true,
    };

    if (isPost) {
      return handleNukePost(params, this.context);
    } else {
      return handleNuke(params, this.context);
    }
  }

  private async safeSynthesize() {
    try {
      const scheduler: Scheduler = defaultScheduler();
      await scheduler.runSynthesis();
      Logger.info('[Actions] Memory synthesis cycle complete');
    } catch (err) {
      Logger.warn(`[Actions] Synthesis failure: ${err}`);
    }
  }

  private async getSubredditName(): Promise<string> {
    try {
      const testSub = await this.context.settings.get<string>('testSubreddit');
      if (testSub) return testSub;
      const sub = await this.context.reddit.getSubredditById(this.context.subredditId);
      return sub.name;
    } catch {
      return 'veyra_test';
    }
  }
}

export const defaultActions = (context: EventContext, memory: Memory, council: Council) =>
  new Actions(context, memory, council);

export default Actions;