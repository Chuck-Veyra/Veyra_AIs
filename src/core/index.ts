// Exporting all sub-modules for external consumption
export * from "./brain";
export * from "./config";
export * from "./events";
export * from "./logger";
export * from "./memory";
export * from "./memoryBridge";
export * from "./__exports__";

// Local imports for the orchestration logic
import * as Brain from "./brain";
import * as Events from "./events";
import * as Memory from "./memory";
import { logger } from "./logger";

/**
 * Global Initialization for the Veyra Core.
 * Orchestrates the startup sequence for all internal systems:
 * 1. Events system (to allow for early listener registration)
 * 2. Memory/Database layers
 * 3. Brain/LLM processing logic
 */
export async function init(...args: any[]) {
  logger.info("[Core] Starting initialization sequence...");

  try {
    // 1. Initialize Events and Hooks first so other modules can register
    Events.init(...args);
    logger.debug("[Core] Events system ready.");

    // 2. Initialize Memory (Storage/Vector DB connections)
    if (typeof (Memory as any).init === 'function') {
      await (Memory as any).init(...args);
      logger.debug("[Core] Memory system ready.");
    }

    // 3. Initialize Brain (LLM configurations/Prompts)
    if (typeof (Brain as any).init === 'function') {
      await (Brain as any).init(...args);
      logger.debug("[Core] Brain system ready.");
    }

    logger.info("[Core] Initialization complete.");
  } catch (error) {
    logger.error("[Core] Critical failure during initialization:", error);
    throw error;
  }
}