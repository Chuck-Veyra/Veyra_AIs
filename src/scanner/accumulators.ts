/**
 * Accumulators manage "heat" levels for threads and posts.
 * They use a decay function to ensure that counts decrease over time,
 * allowing the system to detect bursts of activity (spikes) rather than just totals.
 */

export type Accumulator = {
  count: number;      // The current "heat" score
  lastUpdated: number; // Timestamp of the last interaction
  decayRate: number;   // Time in ms it takes to decay the count by 1
};

// State storage
// Micro: Tracking individual threads
const threadAccumulators: Record<string, Accumulator> = {};

// Macro: Tracking global post activity
const postAccumulator: Accumulator = { 
  count: 0, 
  lastUpdated: Date.now(), 
  decayRate: 1000 * 60 * 10 // Global cools slower (10 mins per unit)
};

/**
 * Calculates the current count after accounting for time elapsed.
 * Formula: New Count = Current Count - (Time Elapsed / Decay Rate)
 */
function decay(acc: Accumulator): number {
  const now = Date.now();
  const elapsed = now - acc.lastUpdated;
  
  // Calculate how much should have decayed since last update
  const decayAmount = elapsed / acc.decayRate;
  
  acc.count = Math.max(acc.count - decayAmount, 0);
  acc.lastUpdated = now;
  
  return acc.count;
}

// --- Micro (Thread Specific) ---

/**
 * Increments the heat for a specific thread.
 * If the thread is new, it initializes a 5-minute decay rate.
 */
export function incrementThread(threadId: string, weight = 1): number {
  if (!threadAccumulators[threadId]) {
    threadAccumulators[threadId] = { 
      count: 0, 
      lastUpdated: Date.now(), 
      decayRate: 1000 * 60 * 5 // Threads cool in 5 mins
    };
  }
  
  const acc = threadAccumulators[threadId];
  decay(acc);
  acc.count += weight;
  
  return acc.count;
}

/**
 * Checks if a thread's current heat exceeds the specified threshold.
 */
export function checkThreadThreshold(threadId: string, threshold = 5): boolean {
  const acc = threadAccumulators[threadId];
  if (!acc) return false;
  
  // We decay first to get the most accurate current reading
  return decay(acc) >= threshold;
}

// --- Macro (Global Activity) ---

/**
 * Increments the global post heat level.
 */
export function incrementPost(weight = 1): number {
  decay(postAccumulator);
  postAccumulator.count += weight;
  return postAccumulator.count;
}

/**
 * Checks if the global post volume has spiked beyond a threshold.
 */
export function checkPostThreshold(threshold = 10): boolean {
  return decay(postAccumulator) >= threshold;
}

/**
 * Optional: Clean up function to prevent memory leaks by removing
 * dead threads from the record.
 */
export function pruneAccumulators(): void {
  const now = Date.now();
  Object.keys(threadAccumulators).forEach(id => {
    const acc = threadAccumulators[id];
    decay(acc);
    // If count is 0 and hasn't been touched in twice the decay rate, delete
    if (acc.count <= 0 && (now - acc.lastUpdated) > (acc.decayRate * 2)) {
      delete threadAccumulators[id];
    }
  });
}