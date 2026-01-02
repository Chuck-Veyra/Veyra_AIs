/**
 * Voice and Personality Types
 * Definitions for controlling the behavior, tone, and acoustic qualities of the AI.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * High-level emotional or stylistic intent.
 */
export type Tone = 'playful' | 'curious' | 'formal' | 'neutral' | 'empathetic' | 'authoritative';

/**
 * Parametric personality traits that influence text generation and prompt engineering.
 * Values are typically normalized between 0 and 1.
 */
export interface VoiceOptions {
  curiosity: number;   // 0-1: Frequency of asking follow-up questions
  verbosity: number;   // 0-1: Length and detail of responses
  humor: number;       // 0-1: Inclusion of jokes or puns
  patience: number;    // 0-1: Depth of explanation for complex topics
  warmth: number;      // 0-1: Friendliness and emotional resonance
}

/**
 * Configuration for Text-to-Speech (TTS) engine mapping.
 */
export interface AudioConfiguration {
  voiceId: string;     // e.g., 'Kore', 'Fenrir', 'Zephyr'
  speed: number;       // 0.5 to 2.0
  pitch: number;       // -20 to 20
  sampleRate: number;  // 16000, 24000, 44100
}

/**
 * A complete persona definition combining personality and vocal characteristics.
 */
export interface VoiceIdentity {
  id: string;
  name: string;
  tone: Tone;
  traits: VoiceOptions;
  audioSettings: AudioConfiguration;
  systemPromptSuffix?: string; // Injected into system instructions
}

/**
 * Hook key definitions for Voice/Persona events.
 */
export const VOICE_HOOKS = {
  ON_TONE_CHANGE: 'voice:onToneChange',
  ON_VOICE_LOAD: 'voice:onLoad',
  ON_SPEECH_START: 'voice:onSpeechStart'
};