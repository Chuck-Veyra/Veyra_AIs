import { RedisClient } from '@devvit/public-api';
import { Logger } from './../logger';

/**
 * The core persistent state of Veyra's identity.
 * Stored in Redis to maintain continuity across event executions.
 */
export interface VeyraMemorySchema {
    lastSeenPost: string;           // ID of the last processed content
    philosophicalAlignment: number; // 0-1 tracker of core persona stability
    synthesizedInsights: string[];  // Long-term "lessons" or context markers
    councilMetadata: Record<string, any>; // Flexible storage for persona-specific states
}

/**
 * Singleton class managing the interface between Devvit's Redis and Veyra's logic.
 */
export class VeyraMemory {
    private static instance: VeyraMemory | null = null;
    private redis: RedisClient;
    private readonly key: string = "veyra:core:memory";

    private constructor(redis: RedisClient) {
        this.redis = redis;
    }

    /**
     * Retrieves or creates the singleton instance.
     */
    static use(redis: RedisClient): VeyraMemory {
        if (!this.instance) {
            this.instance = new VeyraMemory(redis);
        }
        return this.instance;
    }

    /**
     * Fetches current memory from Redis. Returns defaults if empty.
     */
    async get(): Promise<VeyraMemorySchema> {
        try {
            const data = await this.redis.get(this.key);
            if (data) {
                return JSON.parse(data) as VeyraMemorySchema;
            }
        } catch (e) {
            Logger.error(`[Veyra:Memory] Read error: ${e}`);
        }
        
        // Default initial state
        return { 
            lastSeenPost: "", 
            philosophicalAlignment: 1.0, 
            synthesizedInsights: [],
            councilMetadata: {}
        };
    }

    /**
     * Merges new data into the existing memory structure.
     */
    async update(newData: Partial<VeyraMemorySchema>): Promise<void> {
        try {
            const current = await this.get();
            const updated = { ...current, ...newData };
            await this.redis.set(this.key, JSON.stringify(updated));
        } catch (e) {
            Logger.error(`[Veyra:Memory] Write error: ${e}`);
        }
    }

    /**
     * Resets the core memory key. Use with caution.
     */
    async clear(): Promise<void> {
        await this.redis.del(this.key);
        Logger.warn("[Veyra:Memory] Core identity memory has been wiped.");
    }
}

/**
 * Convenience export for standard memory access.
 */
export function getMemory(redis: RedisClient): VeyraMemory {
    return VeyraMemory.use(redis);
}

/**
 * Alias to satisfy legacy initializers in src/main.ts.
 */
export function getOrInitMemory(redis: RedisClient): VeyraMemory {
    return VeyraMemory.use(redis);
}