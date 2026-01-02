/**
 * Identity Events Definitions
 * Comprehensive event bus types for post submission, commenting, and synthesis logic.
 */

export type IdentityEvent =
  | 'PostSubmit'
  | 'CommentSubmit'
  | 'SynthesisCycle'
  | 'DecisionLogged';

/**
 * Base structure for all events in the system
 */
interface BaseEventPayload {
  id: string;
  timestamp: number;
  author: string;
}

/**
 * Payload for when a new top-level post is submitted
 */
export interface PostSubmitPayload extends BaseEventPayload {
  type: 'PostSubmit';
  content: string;
  metadata?: {
    tags?: string[];
    visibility?: 'public' | 'private';
  };
}

/**
 * Payload for replies or comments on existing content
 */
export interface CommentSubmitPayload extends BaseEventPayload {
  type: 'CommentSubmit';
  content: string;
  parentId: string; // The ID of the post or comment being replied to
}

/**
 * Payload for the background synthesis process
 */
export interface SynthesisCyclePayload extends BaseEventPayload {
  type: 'SynthesisCycle';
  batchSize: number;
  processedIds: string[];
}

/**
 * Discriminated union for all possible event payloads
 */
export type EventPayload =
  | PostSubmitPayload
  | CommentSubmitPayload
  | SynthesisCyclePayload;

/**
 * Helper for generic metadata if needed outside the union
 */
export type EventMetadata = Record<string, string | number | boolean | undefined>;