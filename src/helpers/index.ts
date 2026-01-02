/**
 * Helpers Module Index
 * Consolidates all utility sub-modules for easy access across the application.
 */

export * from "./config";
export * from "./events";
export * from "./text";
export * from "./time";
export * from "./__exports__";

import { init as initEvents } from "./events";

/**
 * Initializes all helper sub-modules that require startup logic.
 * This should typically be called during the application bootstrap phase.
 * * @param args - Configuration or context arguments passed to sub-initializers
 */
export function init(...args: any[]): void {
  // Initialize specific helpers that have side effects or setup requirements
  initEvents(...args);
  
  console.log('[Helpers] All modules initialized.');
}