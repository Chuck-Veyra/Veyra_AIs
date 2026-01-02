import { PostSubmit, CommentSubmit } from '@devvit/public-api';
import Memory, { ContentMetadata } from '../core/memory';

/**
 * Ingests incoming Reddit events (Posts or Comments) into the Veyra memory system.
 * This acts as the primary entry point for the scanner to "perceive" the subreddit.
 */
export async function ingestRedditEvent(
  event: PostSubmit | CommentSubmit,
  memory: Memory
): Promise<void> {
  try {
    // Determine if we are dealing with a post or a comment
    const isPost = 'post' in event;
    const type = isPost ? 'post' : 'comment';

    // Normalize the content structure
    const contentToStore: ContentMetadata = {
      id: event.targetId, // The fullname of the post/comment (t3_... or t1_...)
      type: type,
      title: isPost ? event.post?.title : undefined,
      text: isPost 
        ? (event.post?.selftext || '') 
        : (event.comment?.body || ''),
      author: event.author?.name ?? 'unknown',
      createdAt: Date.now(),
      parentId: event.parentId, // Will be the subreddit id for posts, or parent fullname for comments
      flags: [],
      embedding: [], // To be populated by an embedding service if enabled
    };

    // Prevent ingestion of empty content or bot-loop protection could be added here
    if (!contentToStore.text && !contentToStore.title) {
      console.warn(`[Ingestion] Skipping empty content for ID: ${event.targetId}`);
      return;
    }

    await memory.storeContent(contentToStore);
    
    console.log(`[Ingestion] Successfully indexed ${type}: ${event.targetId} by u/${contentToStore.author}`);
  } catch (error) {
    console.error(`[Ingestion] Critical error storing event ${event.targetId}:`, error);
  }
}