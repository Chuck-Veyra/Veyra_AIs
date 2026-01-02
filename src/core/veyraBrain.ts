import { EventContext } from '@devvit/public-api';
import { VeyraCore } from './veyraCore';
import { Logger } from './logger';

/**
 * Represents a discrete piece of information entering the Veyra cognitive system.
 * Can originate from a Reddit post or a specific comment.
 */
type BrainSignal = {
    post?: {
        id: string;
        author: string;
        text: string;
    };
    comment?: {
        id: string;
        author: string;
        text: string;
    };
};

/**
 * VeyraBrain acts as the pre-frontal cortex of the agent.
 * It filters noise, prevents self-loops, and manages the execution flow 
 * between the Devvit event handlers and the VeyraCore logic.
 */
export class VeyraBrain {
    private core: VeyraCore;

    constructor(redis: any) {
        // Initialize the core processing unit with persistent storage access
        this.core = new VeyraCore(redis);
    }

    /**
     * Internal rate-limiting check for synthesis posting.
     * Prevents the bot from spamming the subreddit by checking a cooldown in Redis.
     */
    async requestPostToken(): Promise<boolean> {
        try {
            const lastPostKey = 'veyra:last_synth_post';
            const cooldown = 3600 * 4; // 4-hour cooldown between synthesis posts
            
            const lastPost = await this.core.memory.getRaw(lastPostKey);
            const now = Math.floor(Date.now() / 1000);

            if (lastPost && (now - parseInt(lastPost)) < cooldown) {
                return false;
            }

            // Update the last post time
            await this.core.memory.setRaw(lastPostKey, now.toString());
            return true;
        } catch (err) {
            Logger.error('[Brain] Error checking post token', err);
            return false;
        }
    }

    /**
     * Primary cognitive gate.
     * Evaluates whether an incoming signal is worth the computational cost of processing.
     */
    private shouldEngage(signal: BrainSignal): boolean {
        const data = signal.post || signal.comment;
        if (!data) return false;

        // RULE 1: Identity Guard. Never respond to or process Veyra's own outputs.
        // Replace 'Veyra' with the actual bot username in production if needed.
        const selfUsernames = ['veyra', 'ai-veyra', 'veyra_core'];
        if (selfUsernames.includes(data.author.toLowerCase())) {
            return false;
        }

        // RULE 2: Signal-to-Noise. Ignore empty or ultra-low-signal inputs.
        // Prevents processing of single emojis or one-word "lol" comments.
        if (!data.text || data.text.trim().length < 5) {
            Logger.info(`[Brain] Filtering low-signal input from u/${data.author}`);
            return false;
        }

        return true;
    }

    /**
     * Routes an incoming event into the Core processing pipeline.
     * Used for real-time reactions to comments and posts.
     */
    async process(signal: BrainSignal, context: EventContext) {
        try {
            if (!this.shouldEngage(signal)) {
                // Silently drop low-value signals to keep logs clean
                return;
            }

            const sourceType = signal.post ? 'POST' : 'COMMENT';
            const identifier = signal.post?.id || signal.comment?.id;

            Logger.info(`[Brain] Signal accepted [${sourceType}:${identifier}]. Passing to core.`);
            
            // Pass the signal to the core for memory ingestion and reaction generation
            await this.core.handleEvent(signal, context);

        } catch (err) {
            Logger.error(`[Brain] Critical processing failure for signal: ${err}`);
        }
    }

    /**
     * Periodic synthesis hook.
     * Triggered by a scheduler (e.g., every hour) to merge memories into a "speaking" event.
     */
    async synthesize(context: EventContext) {
        try {
            Logger.info('[Brain] Initiating scheduled synthesis cycle');
            await this.core.runSynthesis(context);
        } catch (err) {
            Logger.error(`[Brain] Synthesis execution failure: ${err}`);
        }
    }
}