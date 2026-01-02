/**

Thresholds and weights for the accumulation logic.

Higher weights trigger responses faster.
*/

// Micro (commenting) thresholds
export const MICRO = {
defaultThreadThreshold: 5,      // Triggers comment after 5 weighted units
decayRateMs: 1000 * 60 * 5,     // 5 minute decay for thread accumulators
maxCommentsPerMinute: 12,       // Hard rate limit per thread

// Weighted contribution values
weights: {
clean_comment: 1.0,           // Standard weight
flagged_comment: 2.5,         // Flagged content accelerates response
authoritative_user: 0.5       // Trusted users don't trigger the bot as fast
}
};

// Macro (posting) thresholds
export const MACRO = {
defaultPostThreshold: 10,       // Triggers new post after 10 weighted units
decayRateMs: 1000 * 60 * 10,    // 10 minute decay for global post accumulator
maxPostsPerHour: 5,             // Hard limit on new posts globally

// Weighted contribution values
weights: {
clean_post: 1.0,
flagged_post: 3.0,            // Violations trigger macro-responses rapidly
viral_spike: 5.0              // Detected high-velocity traffic
}
};

// Safety & Moderation limits
export const SAFETY = {
penaltyScoreCeiling: 10,        // If rules.ts penalty exceeds this, auto-silence
minBodyLength: 50               // Minimum characters to be considered for scanning
};