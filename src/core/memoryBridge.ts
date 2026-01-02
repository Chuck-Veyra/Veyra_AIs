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
export class Memory {
  private static instance: Memory | null = null;
  private readonly INDEX_KEY = 'veyra:index:v3';
  private readonly CONTENT_PREFIX = 'veyra:c:';

  constructor(private redis: RedisClientType) {}

  /**
   * Returns a singleton instance of the Memory service.
   */
  static getInstance(redis: RedisClientType): Memory {
    if (!Memory.instance) {
      Memory.instance = new Memory(redis);
    }
    return Memory.instance;
  }

  /**
   * Stores content metadata and indexes the ID by creation time.
   */
  async storeContent(content: ContentMetadata): Promise<void> {
    const key = `${this.CONTENT_PREFIX}${content.id}`;
    await this.redis.set(key, JSON.stringify(content));
    await this.redis.zAdd(this.INDEX_KEY, { 
      member: content.id, 
      score: content.createdAt 
    });
  }

  /**
   * Retrieves a specific content item by its Reddit ID.
   */
  async getContent(id: string): Promise<ContentMetadata | null> {
    const json = await this.redis.get(`${this.CONTENT_PREFIX}${id}`);
    if (!json) return null;
    try {
      return JSON.parse(json) as ContentMetadata;
    } catch {
      return null;
    }
  }

  /**
   * Lists content created after a certain timestamp.
   */
  async listRecentContent(since: number): Promise<ContentMetadata[]> {
    const ids = await this.redis.zRange(this.INDEX_KEY, since, Infinity, { by: 'score' });
    if (!ids || ids.length === 0) return [];

    const results: ContentMetadata[] = [];
    for (const id of ids) {
      const c = await this.getContent(id);
      if (c) results.push(c);
    }
    return results;
  }
}

/**
 * Helper to initialize or retrieve the Memory singleton.
 */
export const getOrInitMemory = (redis: RedisClientType): Memory => {
  return Memory.getInstance(redis);
};