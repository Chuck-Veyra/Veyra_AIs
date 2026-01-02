import { Logger } from '../core/logger';
import Memory from '../core/memory';

/**
 * Configuration for the Nuke operation
 */
type NukeOptions = {
  targetIds: string[];
  reason?: string;
  dryRun?: boolean; // If true, logs actions without executing deletions
};

/**
 * Execution context provided by the platform
 */
type NukeContext = {
  subredditId: string;
  author: string; // The moderator triggering the action
  reddit: any;    // Reddit API client (Devvit)
};

const MAX_BATCH = 10; // Safety limit to prevent rate-limit bursts

/**
 * Simple authorization check for administrative actions.
 * @param author - The username to check
 */
function isAuthorized(author: string): boolean {
  // Logic to determine if user has permission to nuke
  const allowed = ['Veyra', 'supermod'];
  return allowed.includes(author);
}

/**
 * Handles bulk deletion of Reddit items (posts or comments).
 */
export async function handleNuke(options: NukeOptions, context: NukeContext): Promise<void> {
  if (!isAuthorized(context.author)) {
    Logger.warn(`[Nuke] Unauthorized attempt by ${context.author}`);
    return;
  }

  const targets = options.targetIds.slice(0, MAX_BATCH);
  const modePrefix = options.dryRun ? '[Nuke:DryRun]' : '[Nuke:Execute]';
  
  Logger.info(`${modePrefix} Processing ${targets.length} items requested by ${context.author}`);

  for (const id of targets) {
    if (options.dryRun) {
      Logger.info(`${modePrefix} Would delete item ${id}`);
      continue;
    }

    try {
      // Execute the deletion via Reddit API
      await context.reddit.deleteItem(id);
      
      // Update local tracking/memory
      await Memory.markDeleted(id, options.reason || 'Nuke removal');
      
      Logger.info(`${modePrefix} Successfully deleted ${id}`);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      Logger.error(`${modePrefix} Failed to delete ${id}: ${errorMessage}`);
    }
  }
}

/**
 * Specialized handler for nuking posts. 
 * Can be extended for specific post-only logic like flairing or locking.
 */
export async function handleNukePost(options: NukeOptions, context: NukeContext): Promise<void> {
  const postIds = options.targetIds.slice(0, MAX_BATCH);
  Logger.info(`[NukePost] ${options.dryRun ? 'Safe-preview' : 'Removing'} ${postIds.length} posts`);
  
  await handleNuke({ ...options, targetIds: postIds }, context);
}