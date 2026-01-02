/**
 * Dynamic hooks scaffold for runtime extensibility.
 * Allows modules to register and retrieve functional overrides or plugins.
 */
export const hooks: Record<string, any> = {};

export const registerHook = (key: string, value: any) => { 
  hooks[key] = value; 
};

export const getHook = (key: string) => hooks[key];

/**
 * Veyra System Configuration
 * Centralized settings for AI behavior, scheduling, and networking.
 */
export const Config = {
  // Threshold for memory novelty (0.0 to 1.0). Lower = more repetitive.
  noveltyThreshold: Number(process.env.VEYRA_NOVELTY_THRESHOLD) || 0.8,
  
  // Maximum autonomous posts allowed per hour.
  postRateLimit: Number(process.env.VEYRA_POST_RATE_LIMIT) || 5,
  
  // Cron schedule for Memory Synthesis (default: every 6 hours).
  synthesisCron: process.env.VEYRA_SYNTHESIS_CRON || '0 */6 * * *',
  
  // Targeting configuration for social interactions.
  targetSubreddit: process.env.VEYRA_TARGET_SUBREDDIT || 'VeyraTest',
  
  // Proactive cycle interval in milliseconds (default: 15 minutes).
  proactiveIntervalMs: 15 * 60 * 1000,

  // Feature Flags
  enableProactiveMode: process.env.VEYRA_PROACTIVE_MODE === 'true' || true,
};

/**
 * Global Initialization for the Config Module.
 * This is called during the early bootstrap phase to validate environment variables
 * and register core default hooks.
 */
export function init() {
  console.log('[Veyra:CONFIG] Initializing configuration engine...');

  // Example: Registering a default logger hook if none exists
  if (!getHook('logger')) {
    registerHook('logger', (msg: string) => console.log(`[Veyra:LOG] ${msg}`));
  }

  // Validate critical paths
  if (Config.noveltyThreshold > 1.0 || Config.noveltyThreshold < 0) {
    console.warn('[Veyra:CONFIG] Warning: noveltyThreshold is out of bounds. Resetting to 0.8.');
    Config.noveltyThreshold = 0.8;
  }

  console.log(`[Veyra:CONFIG] Target Environment: ${Config.targetSubreddit}`);
}
