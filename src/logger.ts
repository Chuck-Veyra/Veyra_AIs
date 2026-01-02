/**
 * --- Dynamic Hooks Scaffold ---
 * Allows different parts of the Veyra substrate to register and retrieve
 * shared state or functional hooks dynamically.
 */
export const hooks: Record<string, any> = {};

/**
 * Registers a new hook into the global hook state.
 * @param key The identifier for the hook.
 * @param value The value or function to store.
 */
export const registerHook = (key: string, value: any) => { 
  hooks[key] = value; 
};

/**
 * Retrieves a registered hook by its key.
 * @param key The identifier for the hook.
 */
export const getHook = (key: string) => hooks[key];

/**
 * --- Logger Class ---
 * Provides a standardized way to handle logging throughout the application
 * with level-specific prefixes.
 */
export class Logger {
  /** Logs information to the console. */
  static info(msg: string) { 
    console.log(`[INFO] ${msg}`); 
  }

  /** Logs warnings to the console. */
  static warn(msg: string) { 
    console.warn(`[WARN] ${msg}`); 
  }

  /** Logs errors to the console. */
  static error(msg: string) { 
    console.error(`[ERROR] ${msg}`); 
  }
}

/**
 * Initialization placeholder for any environment-specific setup.
 */
export function init(...args: any[]) { 
  console.log('[Veyra] Logger/Hook system initialized.'); 
}

export default Logger;