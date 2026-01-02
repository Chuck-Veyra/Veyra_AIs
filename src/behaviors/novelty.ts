// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

// src/behaviors/novelty.ts
import { Memory } from './../core/memory';
import { ContentMetadata } from '../types';
import { Logger } from './../logger';

export interface NoveltyResult {
  isNovel: boolean;
  similarityScore: number; // 0–1, higher = more similar
}

/**
 * The Novelty class provides methods to determine how unique a piece of content is
 * compared to existing data in memory using Jaccard similarity.
 */
export class Novelty {
  private memory: Memory;

  constructor(memory: Memory) {
    this.memory = memory;
  }

  /**
   * Evaluates content against a subset of memory to determine its novelty.
   */
  async evaluate(
    content: ContentMetadata,
    comparisonLimit = 10,
    threshold = 0.8
  ): Promise<NoveltyResult> {
    const ids = await this.memory.listContentIds();
    
    // If memory is empty, everything is novel
    if (!ids.length) {
      return { isNovel: true, similarityScore: 0 };
    }

    const words = this.tokenize(content.text);
    if (!words.size) {
      return { isNovel: true, similarityScore: 0 };
    }

    let maxSimilarity = 0;

    // Compare against the most recent items (based on comparisonLimit)
    const recentIds = ids.slice(-comparisonLimit);
    for (const id of recentIds) {
      const existing = await this.memory.getContent(id);
      if (!existing?.text) continue;

      const existingWords = this.tokenize(existing.text);
      const similarity = this.jaccard(words, existingWords);
      
      if (similarity > maxSimilarity) maxSimilarity = similarity;
      
      // Early exit if we find an exact match
      if (maxSimilarity >= 1.0) break;
    }

    const isNovel = maxSimilarity < threshold;

    Logger.info(
      `[Novelty] ID ${content.id} → novel=${isNovel}, similarity=${maxSimilarity.toFixed(2)}`
    );

    return { isNovel, similarityScore: maxSimilarity };
  }

  /**
   * Cleans and splits text into a set of unique tokens.
   */
  private tokenize(text: string): Set<string> {
    return new Set(
      text
        .toLowerCase()
        .replace(/[^\w\s]/g, '') // Simplified regex for performance
        .split(/\s+/)
        .filter(token => token.length > 2) // Filter out very small filler words
    );
  }

  /**
   * Calculates the Jaccard similarity coefficient between two sets.
   */
  private jaccard(a: Set<string>, b: Set<string>): number {
    const intersectionSize = [...a].filter(x => b.has(x)).length;
    const unionSize = a.size + b.size - intersectionSize;
    return unionSize === 0 ? 0 : intersectionSize / unionSize;
  }
}

// Singleton storage
let noveltyInstance: Novelty | null = null;

export const defaultNovelty = (memory: Memory) => {
  if (!noveltyInstance) {
    noveltyInstance = new Novelty(memory);
  }
  return noveltyInstance;
};

export default Novelty;

/**
 * Initializes the novelty module.
 * Registers hooks for external modules to check content uniqueness.
 */
export function init(memory: Memory) {
  Logger.info('[Novelty] Initializing module...');
  
  const instance = defaultNovelty(memory);

  // Register evaluateNovelty hook for system-wide access
  registerHook('evaluateNovelty', async (content: ContentMetadata, limit?: number, threshold?: number) => {
    return await instance.evaluate(content, limit, threshold);
  });

  Logger.info('[Novelty] Hooks registered (evaluateNovelty).');
}