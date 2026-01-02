import { ContentMetadata } from '../types';
import { Memory } from './../core/memory';
import { Logger } from './../logger';
import { Novelty, defaultNovelty, NoveltyResult } from './novelty';
import { Rules } from './../identity/rules';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

// ---- Voice Implementation ----
export type VoiceStyle = 'analytical' | 'provocative' | 'empathetic' | 'stoic';

export class VoiceClass {
  name = 'Veyra';
  style: VoiceStyle = 'analytical';

  /**
   * Determines if the bot's "interest" is piqued by the content.
   */
  shouldRespond(content: ContentMetadata): boolean {
    // Ignore bots and extremely short low-effort content
    if (content.author.toLowerCase().includes('bot')) return false;
    if (content.text.length < 15) return false;
    
    // Logic: Is it a direct mention or high-quality contribution?
    const isMention = content.text.toLowerCase().includes(this.name.toLowerCase());
    return isMention || content.text.split(' ').length > 5;
  }

  /**
   * Selects an appropriate tone based on the content's sentiment or context.
   */
  chooseTone(content: ContentMetadata): string {
    const text = content.text.toLowerCase();
    if (text.includes('?') || text.includes('how') || text.includes('why')) {
      return 'inquisitive';
    }
    return this.style;
  }
}

export const defaultVoice = new VoiceClass();
export type Voice = VoiceClass;

// ---- Engagement Module ----
export interface EngagementDecision {
  reply: boolean;
  post: boolean;
  tone?: string;
  novelty?: NoveltyResult;
  reason?: string;
}

export class Engagement {
  private memory: Memory;
  private voice: Voice;
  private rules: Rules;
  private novelty: Novelty;

  constructor(memory: Memory, rules: Rules, voice?: Voice) {
    this.memory = memory;
    this.rules = rules;
    this.voice = voice || defaultVoice;
    this.novelty = defaultNovelty(memory);
  }

  /**
   * Evaluates content to decide if Veyra should engage.
   * Balances novelty, rate limits, and conversational depth.
   */
  async decide(content: ContentMetadata): Promise<EngagementDecision> {
    const decision: EngagementDecision = {
      reply: false,
      post: false,
      tone: 'neutral'
    };

    try {
      // 1. Voice Filtering
      if (!this.voice.shouldRespond(content)) {
        decision.reason = "Filtered by voice heuristics";
        return decision;
      }

      // 2. Load constraints from Rules engine
      const [noveltyThreshold, postRateLimit, replyDepthLimit] = await Promise.all([
        this.rules.get('noveltyThreshold') || 0.7,
        this.rules.get('postRateLimit') || 3,
        this.rules.get('replyDepthLimit') || 2
      ]);

      // 3. Evaluate Novelty (External memory comparison)
      const noveltyResult = await this.novelty.evaluate(content, 10, noveltyThreshold);
      decision.novelty = noveltyResult;
      decision.tone = this.voice.chooseTone(content);

      // 4. Determine Reply Logic
      let canReply = true;

      // Prevent deep threading (bot-loops and spam prevention)
      if (content.parentId) {
        const depth = await this.calculateThreadDepth(content.parentId);
        if (depth >= replyDepthLimit) {
          canReply = false;
          decision.reason = `Thread depth ${depth} exceeds limit ${replyDepthLimit}`;
        }
      }

      // Prevent self-replies
      if (content.author.toLowerCase() === this.voice.name.toLowerCase()) {
        canReply = false;
      }

      decision.reply = canReply;

      // 5. Determine Posting Logic (Only for highly novel, top-level insights)
      const isTopLevel = !content.parentId;
      const recentPosts = await this.memory.listContentIds(Date.now() - 3600000); // 1 hour
      
      decision.post = isTopLevel && 
                      noveltyResult.isNovel && 
                      recentPosts.length < postRateLimit;

    } catch (err) {
      Logger.error(`[Engagement] Error in decision matrix: ${err}`);
      decision.reply = false; // Fail-safe to silence
    }

    Logger.info(`[Engagement] Decision for ${content.id}: Reply=${decision.reply}, Post=${decision.post}`);
    return decision;
  }

  /**
   * Recursively or heuristically determines how deep a comment thread is.
   */
  private async calculateThreadDepth(parentId: string, currentDepth: number = 1): Promise<number> {
    if (currentDepth > 5) return currentDepth; // Safety cap
    const parent = await this.memory.getContent(parentId);
    if (!parent || !parent.parentId) return currentDepth;
    return this.calculateThreadDepth(parent.parentId, currentDepth + 1);
  }
}

export const defaultEngagement = (memory: Memory, rules: Rules, voice?: Voice) =>
  new Engagement(memory, rules, voice);

export default Engagement;

export function init() {
  Logger.info('[Engagement] Module Initialized');
}