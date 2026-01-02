/**
 * Posting System Types
 * Definitions for content creation, automated synthesis, and cross-platform referencing.
 */

import { MemoryContent } from './memory';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * The raw data required to submit a new post to a subreddit.
 */
export interface PostPayload {
  subredditName: string;
  title: string;
  text: string;
  sendReplies?: boolean;
  flairId?: string;
  isNsfw?: boolean;
}

/**
 * Represents the result of an AI or system-driven synthesis of multiple data points.
 */
export interface SynthesisResult {
  postId: string;
  title: string;
  summary: string;
  highlights: string[];
  contributors: string[];
  sourceMemories?: MemoryContent[]; // Reference back to the memory objects used
}

/**
 * Defines a relationship between the current content and existing items.
 */
export interface CrossReference {
  id: string;
  relevanceScore: number;
  type: 'post' | 'comment';
  url?: string;
  contextSnippet?: string;
}

/**
 * Standard response structure for post creation operations.
 */
export interface PostResult {
  success: boolean;
  url?: string;
  postId?: string;
  error?: string;
  timestamp: number;
}

/**
 * Configuration for scheduled or automated posting tasks.
 */
export interface PostTask {
  id: string;
  payload: PostPayload;
  scheduledTime: Date;
  retryCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}