/**
 * Nuke System Types
 * Definitions for moderation actions, batch operations, and dynamic execution hooks.
 */

// --- Dynamic hooks scaffold ---
// Using a more structured Map for better performance and type safety
export const hooks: Map<string, Function> = new Map();

/**
 * Registers a callback function for specific lifecycle events (e.g., 'onNukeComplete')
 */
export const registerHook = (key: string, callback: Function) => { 
  hooks.set(key, callback); 
};

/**
 * Retrieves a registered hook by key
 */
export const getHook = (key: string) => hooks.get(key);

/**
 * Base properties for destructive or administrative actions
 */
export interface BaseNukeAction {
  remove: boolean;
  lock: boolean;
  skipDistinguished: boolean;
  subredditId: string;
  reason?: string; // Optional removal reason for audit logs
}

/**
 * Specific properties for nuking a comment
 */
export interface NukeProps extends BaseNukeAction {
  commentId: string;
}

/**
 * Specific properties for nuking a post/submission
 */
export interface NukePostProps extends BaseNukeAction {
  postId: string;
}

/**
 * Represents the outcome of a nuke operation
 */
export interface NukeResult {
  success: boolean;
  message: string;
  timestamp: number;
  affectedIds: string[]; // List of IDs (useful for batch results)
}

/**
 * State for tracking long-running batch operations
 */
export interface NukeOperationState {
  total: number;
  processed: number;
  errors: Array<{ id: string; error: string }>;
  isComplete: boolean;
}

/**
 * System initialization
 */
export function init(config?: Record<string, any>) { 
  console.log('[NukeSystem] Initialized with config:', config || 'default'); 
  // Trigger any 'onInit' hooks
  const onInit = getHook('onInit');
  if (onInit) onInit(config);
}