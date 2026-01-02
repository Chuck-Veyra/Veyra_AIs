import { ContentMetadata } from '../types';
import { Logger } from '../logger';

/**
 * Type definition for a Hook function.
 * Hooks allow external modules to tap into the lifecycle of a decision.
 */
type HookFn = (content: ContentMetadata) => Promise<void> | void;

/**
 * Internal state for hook storage.
 */
const hooks: Record<string, any> = {};
const beforeDecisionHooks: HookFn[] = [];
const afterDecisionHooks: HookFn[] = [];

/**
 * Generic key-value hook registration for configuration or state.
 */
export const registerHook = (key: string, value: any) => { 
    hooks[key] = value; 
};

/**
 * Retrieves a generically registered hook/value.
 */
export const getHook = (key: string) => hooks[key];

/**
 * Registers a function to run BEFORE the Council reaches a decision.
 * Useful for data enrichment, sentiment analysis, or safety checks.
 */
export const registerBeforeDecision = (fn: HookFn) => beforeDecisionHooks.push(fn);

/**
 * Registers a function to run AFTER a decision has been executed.
 * Useful for logging, memory updates, or triggering external notifications.
 */
export const registerAfterDecision = (fn: HookFn) => afterDecisionHooks.push(fn);

/**
 * Orchestrates the "Before" pipeline.
 */
export const runBeforeDecision = async (content: ContentMetadata) => {
    for (const fn of beforeDecisionHooks) {
        try {
            await fn(content);
        } catch (error) {
            Logger.error(`[Hooks:Before] Execution failed: ${error}`);
        }
    }
};

/**
 * Orchestrates the "After" pipeline.
 */
export const runAfterDecision = async (content: ContentMetadata) => {
    for (const fn of afterDecisionHooks) {
        try {
            await fn(content);
        } catch (error) {
            Logger.error(`[Hooks:After] Execution failed: ${error}`);
        }
    }
};

/**
 * Initializes the hooks subsystem.
 */
export function init(): void {
    Logger.info('Veyra Identity Hooks initialized.');
}