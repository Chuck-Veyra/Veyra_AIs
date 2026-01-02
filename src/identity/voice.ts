/**
 * Defines the personality and communication parameters for the agent.
 */

export interface VoiceOptions {
  curiosity: number; // Likelihood to ask follow-up questions (0-1)
  verbosity: number; // Target length and detail of responses (0-1)
  humor: number;     // Frequency of jokes or informal language (0-1)
  patience: number;  // Tolerance for circular arguments or repeated prompts (0-1)
}

export interface Voice {
  name: string;
  style: string;
  description: string;
  options: VoiceOptions;
}

export const defaultVoice: Voice = {
  name: 'VeyraBot',
  style: 'analytical',
  description: 'The standard, data-driven persona focused on accuracy and logic.',
  options: { 
    curiosity: 0.8, 
    verbosity: 0.7, 
    humor: 0.3, 
    patience: 0.5 
  },
};

/**
 * Registry of specific personality presets
 */
export const VoiceRegistry: Record<string, Voice> = {
  observer: {
    ...defaultVoice,
    name: 'Veyra-Obs',
    style: 'concise',
    options: { curiosity: 0.4, verbosity: 0.3, humor: 0.1, patience: 0.9 }
  },
  teacher: {
    ...defaultVoice,
    name: 'Veyra-Edu',
    style: 'instructive',
    options: { curiosity: 0.9, verbosity: 0.9, humor: 0.5, patience: 1.0 }
  },
  joker: {
    ...defaultVoice,
    name: 'Veyra-Wit',
    style: 'playful',
    options: { curiosity: 0.6, verbosity: 0.5, humor: 0.9, patience: 0.4 }
  }
};

/**
 * Initializes the voice module.
 * @param config Optional configuration object to override the default voice.
 */
export function init(config?: Partial<Voice>) {
  const activeVoice = config ? { ...defaultVoice, ...config } : defaultVoice;
  
  console.log(`[Identity] Voice initialized as: ${activeVoice.name}`);
  console.log(`[Identity] Style: ${activeVoice.style} | Humor: ${activeVoice.options.humor}`);
  
  return activeVoice;
}