import { RedisClientType } from '@devvit/public-api';

/**
 * Interface representing the structure of stored Reddit content.
 */
export interface ContentMetadata { 
  id: string; 
  author: string; 
  text: string; 
  createdAt: number; 
}

/**
 * Memory Class
 * Manages state persistence using Redis. 
 * Provides an indexed lookup system to retrieve content by timeframe.
 */
export default class Memory {
  private static instance: Memory | null = null;
  private readonly INDEX_KEY = 'veyra:index:v3';
  private readonly CONTENT_PREFIX = 'veyra:c:';

  constructor(private redis: RedisClientType) {}

  /**
   * Returns a singleton instance of the Memory service.
   */
  static getInstance(redis: RedisClientType): Memory {
    if (!this.instance) {
      this.instance = new Memory(redis);
    }
    return this.instance;
  }

  /**
   * Stores content metadata and indexes the ID by creation time.
   * @param content The metadata object to persist.
   */
  async storeContent(content: ContentMetadata): Promise<void> {
    const key = `${this.CONTENT_PREFIX}${content.id}`;
    
    // Store the actual data blob
    await this.redis.set(key, JSON.stringify(content));
    
    // Index the ID by timestamp for range queries
    await this.redis.zAdd(this.INDEX_KEY, { 
      member: content.id, 
      score: content.createdAt 
    });
  }

  /**
   * Retrieves a specific content item by its Reddit ID.
   * @param id The Reddit ID (e.g., t3_...)
   */
  async getContent(id: string): Promise<ContentMetadata | null> {
    const json = await this.redis.get(`${this.CONTENT_PREFIX}${id}`);
    if (!json) return null;
    
    try {
      return JSON.parse(json) as ContentMetadata;
    } catch (e) {
      return null;
    }
  }

  /**
   * Lists content created after a certain timestamp.
   * Useful for context-aware moderation and rate-limit tracking.
   * @param since Unix timestamp in milliseconds.
   */
  async listRecentContent(since: number): Promise<ContentMetadata[]> {
    // Fetch IDs within the score range [since, infinity]
    const ids = await this.redis.zRange(this.INDEX_KEY, since, Infinity, { by: 'score' });
    
    if (!ids || ids.length === 0) return [];

    // Map IDs back to their full content objects
    const results: ContentMetadata[] = [];
    for (const id of ids) {
      const c = await this.getContent(id);
      if (c) results.push(c);
    }
    
    return results;
  }

  /**
   * Utility to clear old index entries to prevent Redis memory bloat.
   * @param olderThan Unix timestamp in milliseconds.
   */
  async cleanup(olderThan: number): Promise<void> {
    await this.redis.zRemRangeByScore(this.INDEX_KEY, 0, olderThan);
  }
}