import { Logger } from '../logger';
import { init as initEngagement } from './engagement';
import { init as initLearning } from './learning';
import { init as initNovelty } from './novelty';
import { init as initActions } from './actions';

// Re-export all sub-modules for clean imports
export * from "./actions";
export * from "./engagement";
export * from "./learning";
export * from "./novelty";
export * from "./__exports__";

/**
 * Global initialization for all behavior-related modules.
 * This sequence ensures that hooks are registered and state is ready 
 * before the main engine starts processing content.
 */
export async function init(...args: any[]) {
  try {
    Logger.info('[Behaviors] Starting initialization sequence...');
    
    // Initialize specific modules
    initEngagement();
    initLearning();
    initNovelty();
    initActions();

    Logger.info('[Behaviors] All behavioral units online.');
  } catch (error) {
    Logger.error(`[Behaviors] Initialization failed: ${error}`);
    throw error;
  }
}