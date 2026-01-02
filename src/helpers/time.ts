/**
 * Time Helpers
 * Utilities for timestamp management, formatting, and performance measurement.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};

/**
 * Registers a dynamic hook for extending time functionality at runtime.
 */
export const registerHook = (key: string, value: any): void => { 
  hooks[key] = value; 
};

/**
 * Retrieves a registered hook by key.
 */
export const getHook = (key: string): any => hooks[key];

/**
 * Returns the current timestamp in milliseconds.
 */
export const now = (): number => Date.now();

/**
 * Returns the current date and time in ISO format.
 */
export const nowISO = (): string => new Date().toISOString();

/**
 * Formats a timestamp (ms) into a human-readable local date and time string.
 */
export const formatDate = (timestamp: number | string | Date): string => {
  const date = new Date(timestamp);
  return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleString();
};

/**
 * Promisified timeout for delaying execution.
 */
export const sleep = async (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Measures the execution time of an asynchronous function.
 * Returns an object containing the function result and the duration in ms.
 */
export const measureTime = async <T>(
  fn: () => Promise<T>
): Promise<{ result: T; duration: number }> => {
  const start = now();
  const result = await fn();
  const duration = now() - start;
  return { result, duration };
};

/**
 * Module initialization
 */
export function init(...args: any[]): void { 
  console.log('[Helpers:Time] Initialized'); 
}