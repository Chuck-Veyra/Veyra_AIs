/**
 * Configuration options for text normalization.
 */
interface ParserOptions {
  toLowerCase?: boolean;
  removeMarkdown?: boolean;
  stripEmojis?: boolean;
}

/**
 * Clean and normalize text for scanner accumulators and pattern matching.
 * * This ensures that variations in spacing, casing, and markdown formatting 
 * don't bypass detection filters.
 */
export function parseText(text: string, options: ParserOptions = {}): string {
  if (!text) return '';

  const {
    toLowerCase = true,
    removeMarkdown = true,
    stripEmojis = false
  } = options;

  let processed = text;

  // 1. Remove Markdown syntax common in Reddit comments/posts
  if (removeMarkdown) {
    processed = processed
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
      .replace(/[*_~`]/g, '')                  // Remove bold, italics, strikethrough, code ticks
      .replace(/^>.*$/gm, '')                  // Remove blockquotes
      .replace(/#+\s+/g, '');                  // Remove headers
  }

  // 2. Strip Emojis if requested (often useful for strict keyword matching)
  if (stripEmojis) {
    processed = processed.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E6}-\u{1F1FF}]/gu, '');
  }

  // 3. Normalize casing
  if (toLowerCase) {
    processed = processed.toLowerCase();
  }

  // 4. Clean whitespace (Trim and collapse multiple spaces/newlines)
  // This is critical for preventing "space-padding" bypasses
  processed = processed
    .trim()
    .replace(/\s+/g, ' ');

  return processed;
}

/**
 * Splits text into a unique set of words/tokens for frequency analysis.
 */
export function tokenize(text: string): string[] {
  const normalized = parseText(text, { toLowerCase: true, removeMarkdown: true });
  return normalized.split(' ').filter(word => word.length > 0);
}

/**
 * Specific parser for URLs to extract domain/path info for the scanner.
 */
export function extractLinks(text: string): string[] {
  const urlRegex = /https?:\/\/[^\s]+/gi;
  return text.match(urlRegex) || [];
}