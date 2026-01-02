import { Logger } from '../logger';

/**
 * Supported event types within the Identity system.
 */
export type IdentityEventType = 'PostSubmit' | 'CommentSubmit' | 'SynthesisCycle' | 'DecisionFinalized';

/**
 * Maps event types to their expected payload structures.
 */
interface EventPayloads {
    PostSubmit: { postId: string; authorId: string; content: string };
    CommentSubmit: { commentId: string; parentId: string; content: string };
    SynthesisCycle: { cycleId: string; startTime: number; participants: string[] };
    DecisionFinalized: { decisionId: string; outcome: any };
}

type EventCallback<T extends IdentityEventType> = (payload: EventPayloads[T]) => Promise<void> | void;

/**
 * Internal state for hook and listener storage.
 */
const hooks: Record<string, any> = {};
const listeners: { [K in IdentityEventType]?: EventCallback<K>[] } = {};

/**
 * Generic key-value hook registration for shared identity state.
 */
export const registerHook = (key: string, value: any) => { 
    hooks[key] = value; 
};

/**
 * Retrieves a generically registered hook/value.
 */
export const getHook = (key: string) => hooks[key];

/**
 * Registers an event listener for a specific Identity event.
 */
export const onEvent = <T extends IdentityEventType>(
    eventType: T, 
    callback: EventCallback<T>
) => {
    if (!listeners[eventType]) {
        listeners[eventType] = [];
    }
    listeners[eventType]!.push(callback);
};

/**
 * Emits an event, executing all registered callbacks concurrently or sequentially.
 * Includes error isolation to prevent one listener from breaking the chain.
 */
export const emitEvent = async <T extends IdentityEventType>(
    eventType: T, 
    payload: EventPayloads[T]
) => {
    const callbacks = listeners[eventType] || [];
    
    if (callbacks.length === 0) return;

    for (const callback of callbacks) {
        try {
            await callback(payload);
        } catch (err) {
            Logger.error(`[Identity:Events] Error in ${eventType} listener:`, err);
        }
    }
};

/**
 * Initializes the identity events subsystem.
 */
export function init(): void {
    Logger.info('Veyra Identity Events initialized.');
}