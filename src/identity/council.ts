import { getMemory } from './memoryBridge';
import { ContentMetadata } from '../core/memoryTypes';
import { Logger } from '../core/logger';
import { emitEvent } from './events';

/**
 * Represents the final determination of the Council regarding an incoming piece of content.
 */
export interface CouncilDecision {
    post: boolean;       // High-level macro synthesis (creating a new independent thread)
    comment: boolean;    // Low-level micro synthesis (responding to existing content)
    synthesize: boolean; // General flag allowing the LLM to process this content
    reasoning?: string;  // Internal log for why this decision was reached
}

export class Council {
    private memory = getMemory();

    // Configuration for rate-limiting and behavior
    private readonly MACRO_WINDOW_MS = 60 * 60 * 1000; // 1 hour
    private readonly MACRO_LIMIT = 5;
    private readonly BLACKLISTED_AUTHORS = ['null', '[deleted]', 'AutoModerator', 'VeyraBot'];

    /**
     * Evaluates content metadata to determine if the system should act upon it.
     */
    async decideAction(metadata: ContentMetadata): Promise<CouncilDecision> {
        // 1. Authenticity/Source Check
        if (!metadata.author || this.BLACKLISTED_AUTHORS.includes(metadata.author)) {
            return this.deny('Author is blacklisted or invalid.');
        }

        // 2. Novelty Check
        const allIds = await this.memory.listContentIds();
        const isNovel = !allIds.includes(metadata.id);

        if (!isNovel) {
            return this.deny('Content ID already processed (not novel).');
        }

        // 3. Macro Post Rate Limit Check
        const recentPosts = await this.memory.listRecentPosts(Date.now() - this.MACRO_WINDOW_MS);
        const canPostMacro = recentPosts.length < this.MACRO_LIMIT;

        // 4. Determine Intent
        const isReply = !!metadata.parentId;
        
        // Logical synthesis: 
        // We post macro if it's novel and we are under the rate limit.
        // We comment if it's a valid parent and not a self-reply.
        const decision: CouncilDecision = {
            post: isNovel && canPostMacro && !isReply,
            comment: isReply && metadata.author !== 'VeyraBot',
            synthesize: isNovel || isReply,
            reasoning: `Novel: ${isNovel}, Under Limit: ${canPostMacro}, Is Reply: ${isReply}`
        };

        // 5. Audit and Dispatch
        Logger.info(`[Council] Decision for ${metadata.id}:`, decision);
        
        // Trigger event for downstream synthesis systems
        await emitEvent('DecisionFinalized', { 
            decisionId: metadata.id, 
            outcome: decision 
        });

        return decision;
    }

    /**
     * Helper to return a standard negative decision
     */
    private deny(reason: string): CouncilDecision {
        return {
            post: false,
            comment: false,
            synthesize: false,
            reasoning: reason
        };
    }
}

// Single instance for standard operation
const instance = new Council();
export const defaultCouncil = () => instance;