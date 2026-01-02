import { VoiceOptions } from './voice';
import { EngagementRules } from './rules';

/**
 * Registry for dynamic hooks and system overrides.
 * Allows runtime modification of identity behavior.
 */
export const hooks: Record<string, any> = {};

export const registerHook = (key: string, value: any) => { 
  hooks[key] = value; 
};

export const getHook = (key: string) => hooks[key];

/**
 * Default personality traits for the system's verbal output.
 */
export const defaultVoiceConfig: VoiceOptions = {
  curiosity: 0.8,    // Propensity to ask follow-up questions
  verbosity: 0.7,    // Target length of responses
  humor: 0.3,        // Frequency of wit/sarcasm
  patience: 0.5,     // Tolerance for repetitive/hostile input
};

/**
 * Operational constraints for the Council's decision-making engine.
 */
export const defaultRulesConfig: EngagementRules = {
  noveltyThreshold: 0.8,   // Minimum uniqueness score required to post
  postRateLimit: 5,        // Max posts per hour
  replyDepthLimit: 3,      // Max levels deep in a comment chain
  synthesisChance: 0.4,    // Probability of initiating a cross-thread synthesis
  patience: 0.5,
  curiosity: 0.8,
  humor: 0.3,
  verbosity: 0.7,
};

/**
 * Configuration State Manager
 */
export interface IdentityConfig {
  voice: VoiceOptions;
  rules: EngagementRules;
  lastUpdated: number;
}

let activeConfig: IdentityConfig = {
  voice: { ...defaultVoiceConfig },
  rules: { ...defaultRulesConfig },
  lastUpdated: Date.now()
};

/**
 * Initializes the identity configuration and loads any persistent overrides.
 */
export function init(...args: any[]) {
  console.log('[Identity Config] Initializing dynamic personality profile...');
  
  // Check for environment-based overrides
  if (process.env.IDENTITY_CURIOSITY) {
    activeConfig.voice.curiosity = parseFloat(process.env.IDENTITY_CURIOSITY);
  }

  // Register internal hooks
  registerHook('current_config', () => activeConfig);
  
  console.log('[Identity Config] Ready with profile:', activeConfig.voice);
}

/**
 * Returns the currently active configuration.
 */
export const getConfig = (): IdentityConfig => activeConfig;

/**
 * Updates the active configuration at runtime.
 */
export const updateConfig = (newParams: Partial<IdentityConfig>) => {
  activeConfig = { 
    ...activeConfig, 
    ...newParams, 
    lastUpdated: Date.now() 
  };
  console.log('[Identity Config] Configuration updated at:', activeConfig.lastUpdated);
};