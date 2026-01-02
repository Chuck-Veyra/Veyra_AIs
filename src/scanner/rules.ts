/**
 * Interface for defined scanning rules.
 */
interface ScanRule {
  id: string;
  test: (text: string) => boolean;
  severity: 'low' | 'medium' | 'high';
}

/**
 * Analyzes text against a suite of heuristic rules to identify
 * potential quality issues or violations.
 */
export function labelFlags(text: string): string[] {
  const flags = new Set<string>();
  const trimmedText = text.trim();

  // 1. Length-based Heuristics
  if (trimmedText.length > 2000) {
    flags.add('excessive_length');
  } else if (trimmedText.length < 5 && trimmedText.length > 0) {
    flags.add('low_effort');
  }

  // 2. Repetition & Novelty Detection
  // Checks for the same word repeated 3+ times consecutively
  const repetitionRegex = /\b(\w+)\s+\1\s+\1\b/i;
  if (repetitionRegex.test(trimmedText)) {
    flags.add('repetition_detected');
  }

  // 3. Spam & Commercial Pattern Matching
  const spamPatterns = [
    /free\s*crypto/i,
    /dm\s*for\s*info/i,
    /whatsapp\s*me/i,
    /low\s*investment/i,
    /guaranteed\s*return/i
  ];
  if (spamPatterns.some(pattern => pattern.test(trimmedText))) {
    flags.add('spam_potential');
  }

  // 4. Formatting Abuse
  // Checks for excessive capitalization (more than 70% of the string)
  const capsCount = (trimmedText.match(/[A-Z]/g) || []).length;
  if (trimmedText.length > 20 && capsCount / trimmedText.length > 0.7) {
    flags.add('excessive_caps');
  }

  // 5. Special Character / Emoji Stuffing
  const specialCharCount = (trimmedText.match(/[^\w\s]/g) || []).length;
  if (trimmedText.length > 10 && specialCharCount / trimmedText.length > 0.4) {
    flags.add('character_stuffing');
  }

  return Array.from(flags);
}

/**
 * High-level summary of the scan results.
 */
export function getSafetyScore(flags: string[]): number {
  const weights: Record<string, number> = {
    'spam_potential': 50,
    'repetition_detected': 20,
    'excessive_caps': 15,
    'character_stuffing': 15,
    'excessive_length': 10,
    'low_effort': 5
  };

  const totalPenalty = flags.reduce((acc, flag) => acc + (weights[flag] || 0), 0);
  return Math.max(0, 100 - totalPenalty);
}