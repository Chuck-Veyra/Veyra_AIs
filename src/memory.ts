import { RedisClient } from '@devvit/public-api';

/**
 * Interface representing the structure of content stored in Veyra's memory.
 */
export type ContentMetadata = {
  id: string;
  type: 'post' | 'comment';
  author?: string;
  text: string;
  createdAt: number;
};

/**
 * The Memory class acts as an abstraction layer over Devvit's Redis client.
 * It manages the persistence of community interactions.
 */
export class Memory {
  private redis: RedisClient | null = null;

  /**
   * Sets the Redis client instance for this memory cycle.
   */
  setRedis(redis: RedisClient) {
    this.redis = redis;
  }

  /**
   * Serializes and stores content metadata into Redis.
   * Keys are prefixed by content type (e.g., "post:t3_abc123").
   */
  async storeContent(content: ContentMetadata) {
    if (!this.redis) {
      console.warn('[Memory] Redis not configured, skipping save.');
      return;
    }
    const key = `${content.type}:${content.id}`;
    // Store content with a TTL (Time To Live) is recommended in production, 
    // but here we use a simple set for persistence.
    await this.redis.set(key, JSON.stringify(content));
    console.log(`[Memory] Stored ${content.type} ${content.id}`);
  }

  /**
   * Retrieves content created after a specific timestamp.
   * Note: In a production environment with high volume, using redis.keys('*') 
   * should be replaced with a sorted set (ZSET) for performance.
   */
  async listRecentContent(since: number): Promise<ContentMetadata[]> {
    if (!this.redis) return [];
    
    // Fetch all keys associated with Veyra content
    const keys = await this.redis.keys('*:*');
    const results: ContentMetadata[] = [];
    
    for (const key of keys) {
      const val = await this.redis.get(key);
      if (val) {
        try {
          const parsed: ContentMetadata = JSON.parse(val);
          if (parsed.createdAt >= since) {
            results.push(parsed);
          }
        } catch (e) {
          console.error(`[Memory] Failed to parse key ${key}`, e);
        }
      }
    }
    
    // Sort by creation time (ascending) to maintain chronological context for AI
    return results.sort((a, b) => a.createdAt - b.createdAt);
  }

  /**
   * Optional: Clears memory older than a certain threshold to prevent Redis bloat.
   */
  async purgeOldContent(olderThan: number) {
    if (!this.redis) return;
    const keys = await this.redis.keys('*:*');
    for (const key of keys) {
      const val = await this.redis.get(key);
      if (val) {
        const parsed: ContentMetadata = JSON.parse(val);
        if (parsed.createdAt < olderThan) {
          await this.redis.del(key);
        }
      }
    }
  }
}

/**
 * Exported singleton instance to be used across the application core.
 */
export const memory = new Memory();