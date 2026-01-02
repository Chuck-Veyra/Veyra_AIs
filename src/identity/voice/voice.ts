/**
 * Voice Definitions & Personality Schema
 * * This file defines the core metrics and tone categories that shape the AI's persona.
 * It also provides a lightweight, dynamic hook registry for runtime personality adjustments.
 */

// --- Dynamic hooks scaffold ---
// Allows external modules to inject logic or state listeners into the voice engine.
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Categorical tones that dictate the overall linguistic style.
 */
export type Tone = 'playful' | 'curious' | 'formal' | 'neutral';

/**
 * Quantitative personality metrics.
 * Values are normalized between 0 and 1.
 */
export interface VoiceOptions {
  curiosity: number;   // Likelihood to ask follow-up questions
  verbosity: number;   // Average length and complexity of responses
  humor: number;       // Frequency of wit or lighthearted remarks
  patience: number;    // Tolerance for ambiguity or repetitive tasks
}

/**
 * The baseline personality configuration.
 * Balanced toward a high-curiosity, moderately talkative assistant.
 */
export const defaultVoice: VoiceOptions = {
  curiosity: 0.8,
  verbosity: 0.7,
  humor: 0.3,
  patience: 0.5,
};

/**
 * Local initialization logic for the voice data structures.
 * This is called by the voice index module.
 */
export function init(...args: any[]) {
  console.log('[Identity Voice] Core definitions initialized.');
}