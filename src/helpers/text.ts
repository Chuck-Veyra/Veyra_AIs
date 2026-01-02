/**
 * Text Helpers
 * Utilities for string manipulation, cleaning, and preview generation.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};

/**
 * Registers a dynamic hook for extending text functionality at runtime.
 */
export const registerHook = (key: string, value: any): void => {
  hooks[key] = value;
};

/**
 * Retrieves a registered hook by key.
 */
export const getHook = (key: string): any => hooks[key];

/**
 * Truncate text to a maximum length, adding ellipsis if needed.
 * Returns the truncated string.
 */
export const truncate = (text: string | null | undefined, maxLength = 100): string => {
  if (!text) return '';
  return text.length <= maxLength ? text : text.slice(0, maxLength).trim() + '...';
};

/**
 * Strip Markdown-like formatting from a string using regex.
 */
export const stripMarkdown = (text: string): string => {
  if (!text) return '';
  // Removes common markdown characters: *, _, ~, `, >
  return text.replace(/([*_~`>])/g, '');
};

/**
 * Generate a preview for text content by stripping formatting and truncating.
 */
export const preview = (text: string | null | undefined, length = 100): string => {
  if (!text) return '';
  const plain = stripMarkdown(text);
  return truncate(plain, length);
};

/**
 * Ensure a string is non-empty, otherwise provide a fallback.
 */
export const safeText = (text: string | null | undefined, fallback = '[empty]'): string => {
  if (!text || text.trim().length === 0) return fallback;
  return text;
};

/**
 * Module initialization
 */
export function init(...args: any[]): void {
  console.log('[Helpers:Text] Initialized');
}