/**
 * Defines the core operational states of the Veyra intelligence system.
 */
export enum VeyraState {
    SCANNING = "SCANNING", // Intelligence gathering & memory retrieval
    STOPPED = "STOPPED",   // Analysis, deduplication, and decision making
    LISTENING = "LISTENING", // Synthesis and content generation
    SPEAKING = "SPEAKING",   // External dissemination/Reddit interaction
}

/**
 * Manages atomic transitions between operational states.
 * Ensures that the system's current activity is tracked and errors are handled 
 * within the context of the active state.
 */
export class VeyraSequencer {
    private currentState: VeyraState | null = null;

    /**
     * Transitions the system into a specific state to execute an asynchronous action.
     * @param state The state to enter (from VeyraState)
     * @param action The asynchronous logic to perform during this state
     * @returns The result of the action
     */
    async transition<T>(state: VeyraState, action: () => Promise<T>): Promise<T> {
        this.currentState = state;
        
        // Log entry for monitoring and debugging
        console.log(`[Veyra:Sequencer] >>> Entering ${state}`);
        
        const startTime = Date.now();

        try {
            const result = await action();
            return result;
        } catch (err) {
            console.error(`[Veyra:Sequencer] !!! Critical Error in ${state}:`, err);
            throw err;
        } finally {
            const duration = Date.now() - startTime;
            console.log(`[Veyra:Sequencer] <<< Exiting ${state} (${duration}ms)`);
            this.currentState = null;
        }
    }

    /**
     * Returns the current operational state of the sequencer.
     */
    getState(): VeyraState | null {
        return this.currentState;
    }

    /**
     * Boolean check to see if the sequencer is currently active.
     */
    isBusy(): boolean {
        return this.currentState !== null;
    }
}