import { VoiceOptions } from './voice';

/**
 * Registry for dynamic middleware and lifecycle triggers.
 */
export const hooks: Record<string, any> = {};

export const registerHook = (key: string, value: any) => { 
  hooks[key] = value; 
};

export const getHook = (key: string) => hooks[key];

/**
 * Type definition for voice lifecycle transitions.
 * Hooks can be used for logging, validation, or triggering external state syncs.
 */
type VoiceHook = (voice: VoiceOptions) => void | Promise<void>;

const beforeVoiceChangeHooks: VoiceHook[] = [];
const afterVoiceChangeHooks: VoiceHook[] = [];

/**
 * Registers a function to run BEFORE the system personality is updated.
 * Useful for validating parameters or preventing extreme shifts.
 */
export const registerBeforeVoiceChange = (fn: VoiceHook) => beforeVoiceChangeHooks.push(fn);

/**
 * Registers a function to run AFTER the system personality is updated.
 * Useful for broadcasting changes to the UI or adjusting the Council's behavior.
 */
export const registerAfterVoiceChange = (fn: VoiceHook) => afterVoiceChangeHooks.push(fn);

/**
 * Executes all 'before' hooks sequentially.
 */
export async function runBeforeVoiceChange(voice: VoiceOptions) {
  for (const fn of beforeVoiceChangeHooks) {
    try {
      await fn(voice);
    } catch (error) {
      console.error('[Voice Hooks] Error in beforeVoiceChange hook:', error);
    }
  }
}

/**
 * Executes all 'after' hooks sequentially.
 */
export async function runAfterVoiceChange(voice: VoiceOptions) {
  for (const fn of afterVoiceChangeHooks) {
    try {
      await fn(voice);
    } catch (error) {
      console.error('[Voice Hooks] Error in afterVoiceChange hook:', error);
    }
  }
}

/**
 * Initializes the voice hook system.
 */
export function init(...args: any[]) {
  console.log('[Identity Voice Hooks] Lifecycle event system initialized.');
  
  // Register standard internal hooks for inspection
  registerHook('voice_lifecycle', {
    beforeCount: () => beforeVoiceChangeHooks.length,
    afterCount: () => afterVoiceChangeHooks.length
  });
}