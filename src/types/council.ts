/**
 * Council Decision Definitions
 * Defines the structure for AI-driven decisions regarding content interaction.
 */

/**
 * Detailed breakdown of the council's decision on a piece of content.
 */
export interface ActionDecision {
  /** Whether to create a brand new top-level post */
  post: boolean;
  
  /** Whether to reply to the specific item being analyzed */
  reply: boolean;
  
  /** Whether this content should be added to a summary or synthesis of multiple threads */
  synthesize: boolean;
  
  /** The suggested emotional or professional tone for the response (e.g., "helpful", "skeptical", "concise") */
  tone?: string;

  /** 0.0 to 1.0 confidence score for the primary recommendation */
  confidence: number;

  /** A brief explanation of why this specific action was chosen */
  rationale?: string;
}

/**
 * Represents the input provided to the council for evaluation
 */
export interface CouncilEvaluationInput {
  contentId: string;
  context: string;
  relevanceScore: number;
}

/**
 * The final output of a council deliberation session
 */
export interface CouncilVerdict {
  decision: ActionDecision;
  timestamp: number;
  modelIdentifier: string;
}

/**
 * Constants for standard persona tones
 */
export const CouncilTones = {
  OBJECTIVE: 'objective',
  ASSISTIVE: 'assistive',
  CRITICAL: 'critical',
  HUMOROUS: 'humorous',
  CURIOUS: 'curious',
} as const;