/**
 * Main entry point for the UI module.
 * Consolidates exports from all UI components and utility layers.
 */

export * from "./dialogs";
export * from "./forms";
export * from "./helpers";
export * from "./inputs";
export * from "./menu";
export * from "./panels";
export * from "./render";
export * from "./toasts";
export * from "./__exports__";

import { init as initHelpers } from "./helpers";

/**
 * Initializes the UI subsystem.
 * This should be called during the application bootstrap phase.
 * * @param config Optional configuration object for UI behavior
 */
export function init(config: Record<string, any> = {}) {
  console.log('[UI] Initializing UI subsystem...');
  
  // Initialize sub-modules
  initHelpers();
  
  // Optional: Add logic here to register global event listeners 
  // or set up theme variables based on config.
  
  if (config.debug) {
    console.debug('[UI] Debug mode enabled for UI components.');
  }

  console.log('[UI] Initialization complete.');
}