/**
 * Hooks provide a central registry for dynamic logic injection.
 * This allows different modules to register handlers that can be 
 * retrieved at runtime without creating circular dependencies.
 */

export type HookHandler = (...args: any[]) => any;

export const hooks: Record<string, HookHandler> = {};

/**
 * Registers a function under a specific key.
 * @param key The unique identifier for the hook (e.g., 'onPostCreated')
 * @param value The function to be executed
 */
export const registerHook = (key: string, value: HookHandler): void => {
  hooks[key] = value;
};

/**
 * Retrieves a registered hook.
 * @param key The unique identifier for the hook
 * @returns The function or undefined if not registered
 */
export const getHook = <T extends HookHandler>(key: string): T | undefined => {
  return hooks[key] as T;
};

/**
 * Common hook keys used throughout the application to 
 * prevent magic-string bugs.
 */
export const HOOK_KEYS = {
  PRE_POST_VALIDATION: 'pre_post_validation',
  POST_RATE_LIMIT_HIT: 'post_rate_limit_hit',
  ON_CONFIG_UPDATE: 'on_config_update',
  TRANSFORM_DATA: 'transform_data',
};