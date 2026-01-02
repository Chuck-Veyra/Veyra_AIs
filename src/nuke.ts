import { EventContext } from '@devvit/public-api';

/**
 * Configuration for moderation actions.
 */
interface NukeParams {
  commentId?: string;
  postId?: string;
  remove?: boolean; // Whether to delete/remove the content
  lock?: boolean;   // Whether to lock the thread/comment
  skipDistinguished?: boolean; // Protective check for moderator/admin posts
}

/**
 * Handles moderation for a specific comment.
 * Useful for targeted AI-driven removals of toxic content.
 */
export async function handleNuke(params: NukeParams, context: EventContext) {
  const { commentId, remove, lock, skipDistinguished } = params;

  try {
    if (!commentId) throw new Error('No commentId provided');

    const comment = await context.reddit.getCommentById(commentId);
    if (!comment) return { success: false, message: 'Comment not found' };

    // Safety check: Don't remove mod or admin distinguished comments
    if (skipDistinguished && comment.distinguishedBy) {
      return { success: false, message: 'Skipped distinguished comment' };
    }

    if (remove) {
      await context.reddit.remove(commentId, false); // false = not spam
    }
    
    if (lock) {
      // Devvit's current SDK often handles locking via the comment object or mod actions
      await context.reddit.lock(commentId);
    }

    return { success: true, message: 'Action completed' };
  } catch (err: any) {
    console.error(`[Nuke] Error on comment ${commentId}:`, err);
    return { success: false, message: err.message || 'Unknown error' };
  }
}

/**
 * Handles "Nuking" a post. 
 * This is a high-level action that can lock a post and optionally 
 * clear out all existing comments (e.g., in a brigaded thread).
 */
export async function handleNukePost(params: NukeParams, context: EventContext) {
  const { postId, remove, lock, skipDistinguished } = params;

  try {
    if (!postId) throw new Error('No postId provided');

    const post = await context.reddit.getPostById(postId);
    if (!post) return { success: false, message: 'Post not found' };

    // If 'remove' is true for a post nuke, we typically clear the comments
    if (remove) {
      // Retrieve comments from the post
      const comments = await context.reddit.getComments({
        postId: postId,
        limit: 100, // Reasonable limit for a single sweep
      }).all();

      // Bulk remove non-distinguished comments
      const removalTasks = comments
        .filter(c => !(skipDistinguished && c.distinguishedBy))
        .map(c => context.reddit.remove(c.id, false));
      
      await Promise.all(removalTasks);
    }

    if (lock) {
      await context.reddit.lock(postId);
    }

    return { success: true, message: 'Post moderation completed' };
  } catch (err: any) {
    console.error(`[Nuke] Error on post ${postId}:`, err);
    return { success: false, message: err.message || 'Unknown error' };
  }
}

