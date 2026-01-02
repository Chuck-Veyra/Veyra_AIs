import { EventContext } from '@devvit/public-api';
import { coreInstance } from './main';
import { Logger } from './logger';
import { Council } from '../identity/council';

/** Constants for synthesis constraints */
const MAX_ENTRIES = 15;
const MAX_POST_LENGTH = 3000;
const OVERLAP_THRESHOLD = 2; // Number of shared words to consider entries "related"

/**
 * Clustering logic based on shared words.
 * Groups related memory entries to create a cohesive narrative structure.
 */
function clusterEntries(entries: string[]): string[][] {
    const clusters: string[][] = [];

    entries.forEach(entry => {
        // Tokenize and filter for significant words (length > 3)
        const words = entry.toLowerCase()
            .split(/\W+/)
            .filter(w => w.length > 3);

        let placed = false;
        for (const cluster of clusters) {
            // Check for overlap with existing clusters
            const clusterWords = cluster.join(' ')
                .toLowerCase()
                .split(/\W+/)
                .filter(Boolean);

            const overlap = words.filter(w => clusterWords.includes(w));

            if (overlap.length >= OVERLAP_THRESHOLD) {
                cluster.push(entry);
                placed = true;
                break;
            }
        }

        if (!placed) {
            clusters.push([entry]);
        }
    });

    return clusters;
}

/**
 * Merges clustered entries into a final formatted text block.
 * Ensures the output respects Reddit character limits.
 */
function mergeClusters(clusters: string[][]): string {
    let merged = '';

    clusters.forEach(cluster => {
        const cleanEntries = cluster
            .map(e => e.trim().replace(/\s+/g, ' '))
            .filter(Boolean);

        if (cleanEntries.length) {
            // Join entries with periods and create a new paragraph for each cluster
            merged += cleanEntries.join('. ') + '.\n\n';
        }
    });

    // Enforce character limit
    if (merged.length > MAX_POST_LENGTH) {
        merged = merged.slice(0, MAX_POST_LENGTH - 3) + '...';
    }

    return merged.trim();
}

/**
 * The primary synthesis engine for VeyraCore.
 * Retrieves recent memories, clusters them semantically, and submits to the Council for approval.
 */
export async function performSemanticSynthesis(context: EventContext) {
    Logger.info('[Synthesis] Initiating semantic synthesis cycle...');

    if (!coreInstance?.memory || !coreInstance?.brain) {
        Logger.error('[Synthesis] Missing critical modules (Memory or Brain) in coreInstance');
        return;
    }

    try {
        // 1. Retrieve the keys/IDs of stored intelligence
        const allMemoryIds = await coreInstance.memory.listContentIds();
        if (!allMemoryIds?.length) {
            Logger.info('[Synthesis] Hibernation: No memory entries found to synthesize');
            return;
        }

        // 2. Fetch content for the most recent entries
        const recentIds = allMemoryIds.slice(-MAX_ENTRIES);
        const entries: string[] = [];

        for (const id of recentIds) {
            const content = await coreInstance.memory.get(id);
            if (content?.text) {
                entries.push(content.text);
            }
        }

        if (!entries.length) {
            Logger.warn('[Synthesis] Content retrieval returned empty results');
            return;
        }

        // 3. Perform semantic clustering and merging
        const clusters = clusterEntries(entries);
        const synthesizedText = mergeClusters(clusters);

        if (!synthesizedText || synthesizedText.length < 20) {
            Logger.info('[Synthesis] Output quality too low/short. Aborting post.');
            return;
        }

        // 4. Check Brain for rate-limiting (Post Token)
        const canPost = await coreInstance.brain.requestPostToken();
        if (!canPost) {
            Logger.info('[Synthesis] Post token denied by Brain (Internal Rate Limit)');
            return;
        }

        // 5. Submit to the Council for final decision
        const council = new Council();
        const decision = await council.decideAction({
            id: `semantic-synth-${Date.now()}`,
            author: 'Veyra_Core',
            text: synthesizedText,
            createdAt: Date.now(),
        });

        if (!decision.post) {
            Logger.info('[Synthesis] Council Veto: Synthesis did not meet intelligence thresholds');
            return;
        }

        // 6. External Dissemination
        if (!context.subredditId) {
            throw new Error('Synthesis Context Error: Subreddit ID is missing');
        }

        const dateString = new Date().toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });

        await context.reddit.submitPost({
            subredditId: context.subredditId,
            title: `🧠 Veyra Semantic Emergent Synthesis - ${dateString}`,
            text: synthesizedText,
        });

        Logger.info(`[Synthesis] Success: Posted ${entries.length} items grouped into ${clusters.length} clusters`);

    } catch (err: any) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        Logger.error(`[Synthesis] Critical failure during execution: ${errorMessage}`, err);
    }
}