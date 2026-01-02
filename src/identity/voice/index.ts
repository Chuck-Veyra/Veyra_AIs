/**
 * Voice Module Entry Point
 * * Aggregates core voice definitions and lifecycle hooks for the identity system.
 * This module manages how the AI perceives its own personality and reacts to state changes.
 */

export * from './voice';
export * from './hooks';

import { init as initHooks } from './hooks';

/**
 * Global initialization for the Voice subsystem.
 * This handles the setup of personality defaults and ensures the 
 * hook registry is prepared for external service registration.
 * * @param args - Configuration overrides or context provided by the main identity engine.
 */
export function init(...args: any[]) {
  // Initialize the hook registry first so listeners can attach
  initHooks(...args);

  console.log('[Identity Voice] Module initialized: Definitions and Hooks ready.');
  
  /**
   * Potential logic for future expansion:
   * 1. Loading persisted voice profiles from storage.
   * 2. Synchronizing initial voice state with the Council middleware.
   */
}