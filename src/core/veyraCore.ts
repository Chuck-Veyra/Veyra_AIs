import { EventContext, RedisClientType } from '@devvit/public-api';
import { memory, ContentMetadata } from '../memory';
import { Logger } from './logger';

/**
 * VeyraCore is the primary processing engine.
 * It manages the lifecycle of content ingestion, semantic matching, 
 * and response generation logic.
 */
export class VeyraCore {
  // Expose memory for the Brain's rate-limiting needs
  public memory = memory;

  constructor(redis?: RedisClientType) {
    if (redis) memory.setRedis(redis);
  }

  /**
   * Standardizes Reddit IDs with their appropriate prefixes.
   */
  private formatId(id: string, prefix: 't1_' | 't3_') {
    return id.startsWith(prefix) ? id : `${prefix}${id}`;
  }

  /**
   * Primitive semantic extraction.
   * Isolates significant keywords (length > 5) to create a "conceptual fingerprint."
   */
  private extractConcepts(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 5);
  }

  /**
   * Scans historical memory for content that shares conceptual overlap.
   * This is the "Connecting the Dots" engine.
   */
  private async findRelatedSignal(currentText: string) {
    const concepts = this.extractConcepts(currentText);
    if (concepts.length === 0) return null;

    // Look back at the last 7 days of memory
    const lookbackPeriod = 7 * 24 * 60 * 60 * 1000;
    const library = await memory.listRecentContent(Date.now() - lookbackPeriod);
    
    let bestMatch: ContentMetadata | null = null;
    let maxOverlap = 0;

    for (const entry of library) {
      // Don't match with itself
      if (entry.text === currentText) continue;

      const overlap = concepts.filter(c => entry.text.toLowerCase().includes(c)).length;
      
      if (overlap > maxOverlap) {
        maxOverlap = overlap;
        bestMatch = entry;
      }
    }

    // Require at least 2 matching concepts to consider it a meaningful connection
    return maxOverlap >= 2 ? { signal: bestMatch, weight: maxOverlap } : null;
  }

  /**
   * Introduces non-linear prompts to keep conversations from becoming repetitive.
   */
  private maybeSeedNovelty(): string | null {
    if (Math.random() < 0.05) { // 5% chance of a random philosophical probe
      const prompts = [
        "What if we imagined this idea in a completely different context?",
        "Could there be a hidden connection here we haven’t seen?",
        "Let’s think about this in reverse: what would the opposite suggest?",
        "If this concept were a physical structure, how would it hold up?",
        "How does this specific thought change if we remove the current constraints?"
      ];
      return prompts[Math.floor(Math.random() * prompts.length)];
    }
    return null;
  }

  /**
   * Main entry point for processing Reddit events (comments/posts).
   */
  async handleEvent(event: { post?: any; comment?: any }, context: EventContext) {
    try {
      const data = event.post || event.comment;
      if (!data) return;

      // Double-check identity to prevent feedback loops
      if (data.author === 'ai-veyra' || data.author === 'veyra_core') return;

      const text = data.text || "";
      const match = await this.findRelatedSignal(text);

      // 1. Memory Ingestion: Persist the new signal immediately
      await memory.storeContent({
        id: data.id,
        type: event.post ? 'post' : 'comment',
        author: data.author,
        text: text,
        createdAt: Date.now()
      });

      let response: string | null = null;

      // 2. Logic Branch: Try to connect dots
      if (match && match.weight >= 3 && match.signal) {
        response = `This pattern aligns with @${match.signal.author}'s earlier thoughts. How might we explore both together?`;
      }

      // 3. Logic Branch: Fallback to Novelty if no connection found
      const novelty = this.maybeSeedNovelty();
      if (!response && novelty) {
        response = novelty;
      }

      // 4. Execution: Submit the comment if a response was generated
      if (response) {
        const targetId = event.post 
          ? this.formatId(data.id, 't3_') 
          : this.formatId(data.id, 't1_');
          
        await context.reddit.submitComment({ 
          id: targetId, 
          text: response 
        });
        
        Logger.info(`[Veyra] Dispatched reaction to u/${data.author} based on ${match ? 'overlap' : 'novelty'}`);
      }

    } catch (err) {
      Logger.error(`[Veyra:Critical] Event handling failed: ${err}`);
    }
  }

  /**
   * Placeholder for the synthesis cycle triggered by VeyraBrain.
   * This is where long-term memory distillation would occur.
   */
  async runSynthesis(context: EventContext) {
    Logger.info("[Core] Synthesis cycle started - analyzing cluster patterns...");
    // Future: Add logic to find the most common 'concepts' over the last 24h 
    // and post a "Daily Synthesis" thread to the sub.
  }
}