/**
 * Memory and Vector Storage Types
 * Definitions for content storage, embedding vectors, and user contribution tracking.
 */

export type EmbeddingVector = number[];

/**
 * Core content unit stored in the system memory.
 * Represents a discrete piece of information with its vector representation.
 */
export interface MemoryContent {
  id: string;
  type: 'post' | 'comment';
  title?: string;
  text: string;
  author: string;
  createdAt: number;
  parentId?: string; // Links comments to posts or posts to threads
  embedding: EmbeddingVector;
  metadata?: Record<string, any>; // Flexible field for extra context (e.g., tags, sentiment)
}

/**
 * Result of a vector similarity search
 */
export interface MemoryQueryResult {
  content: MemoryContent;
  similarity: number; // Score typically between 0 and 1
}

/**
 * Tracks the participation and footprint of a specific user within the memory bank.
 */
export interface ContributionRecord {
  username: string;
  contentIds: string[];
  contributionCount: number;
  lastActive: number;
  totalTokens?: number; // Estimated weight of their contributions
}

/**
 * Configuration for vector operations
 */
export interface VectorConfig {
  dimensions: number;
  model: string;
  metric: 'cosine' | 'euclidean' | 'dot_product';
}

/**
 * Represents a cluster or "Theme" identified within the memory
 */
export interface MemoryCluster {
  id: string;
  label: string;
  centroid: EmbeddingVector;
  memberIds: string[];
}