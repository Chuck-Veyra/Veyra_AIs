import { EventContext } from '@devvit/public-api';
import { Logger } from './../logger';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Defines the parameters governing Veyra's interaction personality
 * and technical constraints.
 */
export interface EngagementRules {
  noveltyThreshold: number;    // 0-1, higher = stricter novelty detection
  postRateLimit: number;       // Max posts/comments per hour
  replyDepthLimit: number;     // Max reply chain depth
  synthesisChance: number;     // 0-1 probability to trigger synthesis per event
  patience: number;            // 0-1, higher = waits longer before replying
  curiosity: number;           // 0-1, higher = more likely to respond
  humor: number;               // 0-1, playful elements probability
  verbosity: number;           // 0-1, length of replies
  temperature: number;         // 0-1, randomness/creativity of the council
}

const defaultRules: EngagementRules = {
  noveltyThreshold: 0.8,
  postRateLimit: 5,
  replyDepthLimit: 3,
  synthesisChance: 0.4,
  patience: 0.5,
  curiosity: 0.8,
  humor: 0.3,
  verbosity: 0.7,
  temperature: 0.75,
};

export class Rules {
  private context: EventContext;
  private currentRules: EngagementRules;

  constructor(context: EventContext, rules?: Partial<EngagementRules>) {
    this.context = context;
    this.currentRules = { ...defaultRules, ...rules };
  }

  /**
   * Fetches a specific rule, prioritizing Devvit Settings, then local state, then defaults.
   */
  async get<K extends keyof EngagementRules>(key: K): Promise<EngagementRules[K]> {
    try {
      // Attempt to pull from the Devvit settings UI if available
      const value = await this.context.settings.get(key);
      if (value !== undefined && value !== null) {
        return value as EngagementRules[K];
      }
      return this.currentRules[key];
    } catch (e) {
      Logger.warn(`[Rules] Failed to get setting ${key}, using default. Error: ${e}`);
      return this.currentRules[key];
    }
  }

  /**
   * Updates a rule both in memory and in the persistent Devvit settings.
   */
  async set<K extends keyof EngagementRules>(key: K, value: EngagementRules[K]) {
    this.currentRules[key] = value;
    try {
      await this.context.settings.set(key, value);
      Logger.info(`[Rules] Persisted ${key} = ${value}`);
    } catch (e) {
      Logger.warn(`[Rules] Failed to persist setting ${key}. Error: ${e}`);
    }
  }

  /**
   * Syncs all rules from the persistent store into the local instance state.
   * Useful at the start of an event cycle.
   */
  async refresh(): Promise<void> {
    const keys = Object.keys(defaultRules) as Array<keyof EngagementRules>;
    for (const key of keys) {
      const val = await this.get(key);
      this.currentRules[key] = val;
    }
    Logger.info('[Rules] State refreshed from settings.');
  }

  /**
   * Returns a snapshot of the current rules.
   */
  getAll(): EngagementRules {
    return { ...this.currentRules };
  }
}

export const defaultRulesInstance = (context: EventContext) => new Rules(context);

export default Rules;

/**
 * Component initialization logic
 */
export function init() { 
  Logger.info('[Rules] Identity system rules initialized.');
}