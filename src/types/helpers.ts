/**
 * Helper Utility Types
 * Standardized interfaces for common utility operations like rate limiting, 
 * string manipulation, and system responses.
 */

/**
 * Result of a rate limiting check
 */
export interface RateLimitResult {
  allowed: boolean;
  currentCount: number;
  limit: number;
  remaining: number; // Added to help UI show quota
  resetTimestamp?: number; // MS until the limit resets
}

/**
 * Result of string truncation operations
 */
export interface TruncateResult {
  original: string;
  truncated: string;
  wasTruncated: boolean;
  length: number; // Length after truncation
}

/**
 * Generic result for duration-based operations (useful for Synthesis cycles)
 */
export interface DurationResult {
  startTime: number;
  endTime: number;
  elapsedMs: number;
}

/**
 * Standardized API or Service Response wrapper
 */
export interface ServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
}

/**
 * Pagination helper for list-based events or data
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}