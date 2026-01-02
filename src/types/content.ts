/**
 * Content Type Definitions
 * Defines the structure for Reddit content (Posts/Comments) 
 * processed and stored within the application.
 */

export enum ContentType {
  POST = 'post',
  COMMENT = 'comment',
}

/**
 * Base metadata shared by all content types.
 */
export interface ContentMetadata {
  id: string;
  type: ContentType;
  author: string;
  text: string;
  createdAt: number;
  
  // Optional Fields
  title?: string;
  parentId?: string;
  subreddit?: string;
  permalink?: string;
  
  /** * Vector embedding for semantic search.
   * Usually a high-dimensional array (e.g., 768 or 1536 floats).
   */
  embedding?: number[];
}

/**
 * Specifically representing a Reddit Post
 */
export interface PostMetadata extends ContentMetadata {
  type: ContentType.POST;
  title: string; // Posts usually require a title
}

/**
 * Specifically representing a Reddit Comment
 */
export interface CommentMetadata extends ContentMetadata {
  type: ContentType.COMMENT;
  parentId: string; // Comments always have a parent (post or comment)
}

/**
 * A search result extension that includes relevance scoring.
 */
export interface ContentSearchResult {
  content: ContentMetadata;
  score: number; // Similarity score (0.0 to 1.0)
}

/**
 * Utility type for content that hasn't been vectorized yet.
 */
export type RawContent = Omit<ContentMetadata, 'embedding'>;