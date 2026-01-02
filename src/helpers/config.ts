import { EventContext } from '@devvit/public-api';

/**
 * --- Dynamic Hooks Scaffold ---
 * A simple registry for storing and retrieving runtime hooks or callbacks.
 */
export const hooks: Record<string, any> = {};

/**
 * Registers a new hook or value into the global hooks registry.
 */
export const registerHook = (key: string, value: any): void => {
  hooks[key] = value;
};

/**
 * Retrieves a registered hook from the global registry.
 */
export const getHook = (key: string): any => {
  return hooks[key];
};

/**
 * --- Devvit Settings Management ---
 */

/**
 * Safely retrieves a setting from the Devvit settings store.
 * @template T The expected type of the setting.
 * @param context The Devvit EventContext.
 * @param key The unique key of the setting.
 * @param defaultValue A fallback value if the setting is null or retrieval fails.
 */
export const getSetting = async <T>(
  context: EventContext,
  key: string,
  defaultValue?: T
): Promise<T | undefined> => {
  try {
    const value = await context.settings.get<T>(key);
    return value ?? defaultValue;
  } catch (error) {
    console.error(`[Helpers][Config] Error getting setting "${key}":`, error);
    return defaultValue;
  }
};

/**
 * Updates a setting in the Devvit settings store.
 * @template T The type of the value to store.
 */
export const setSetting = async <T>(
  context: EventContext,
  key: string,
  value: T
): Promise<void> => {
  try {
    await context.settings.set(key, value);
  } catch (e) {
    console.warn(`[Helpers][Config] Failed to set "${key}":`, e);
  }
};

/**
 * Initialization routine for configuration-related tasks.
 */
export function init(...args: any[]): void {
  console.log('[Helpers][Config] Initialized with', args.length, 'arguments.');
}