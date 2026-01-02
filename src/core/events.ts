/**
 * Dynamic hooks registry.
 * Allows external modules to inject behaviors or configurations
 * without direct imports.
 */
export const hooks: Record<string, any> = {};

export const registerHook = (key: string, value: any) => {
  hooks[key] = value;
};

export const getHook = (key: string) => hooks[key];

/**
 * Valid Event Types for the Veyra Core.
 */
export type CoreEvent = 'PostSubmit' | 'CommentSubmit' | 'SynthesisCycle';
export type EventCallback = (payload: any) => Promise<void> | void;

/**
 * Internal listener registry.
 */
const listeners: Record<CoreEvent, EventCallback[]> = {
  PostSubmit: [],
  CommentSubmit: [],
  SynthesisCycle: [],
};

/**
 * Register a callback for a core event.
 * @param event - The CoreEvent string to listen for.
 * @param cb - Async or sync callback function.
 */
export const onEvent = (event: CoreEvent, cb: EventCallback) => {
  if (!listeners[event]) {
    // If we add dynamic events in the future, we can initialize the array here
    listeners[event] = [];
  }
  listeners[event].push(cb);
};

/**
 * Emit an event, invoking all registered callbacks.
 * This runs callbacks sequentially to maintain consistency in memory/state updates,
 * but catches errors so the event chain doesn't break.
 * * @param event - The event to trigger.
 * @param payload - The data to pass to listeners (usually metadata + context).
 */
export const emitEvent = async (event: CoreEvent, payload: any) => {
  const callbacks = listeners[event];
  
  if (!callbacks) {
    console.warn(`[CoreEvents] Attempted to emit unknown event type: ${event}`);
    return;
  }

  // Execute callbacks in sequence to ensure deterministic state transitions
  for (const cb of callbacks) {
    try {
      await cb(payload);
    } catch (err) {
      // Log error but continue to the next listener
      console.error(`[CoreEvents] Error in callback for ${event}:`, err);
    }
  }

  // Debug log for internal monitoring
  if (callbacks.length > 0) {
    console.debug(`[CoreEvents] ${event} emitted to ${callbacks.length} listeners.`);
  }
};

/**
 * System initialization for events.
 * Can be used to seed initial hooks or setup third-party bridge listeners.
 */
export function init(...args: any[]) { 
  console.log('[CoreEvents] System initialized');
}