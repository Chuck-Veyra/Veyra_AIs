/**
 * Log levels for the scanner to help filter output in Devvit logs.
 */
export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

/**
 * Structured logger for the Veyra scanner.
 * Standardizes log output for easier monitoring via Devvit CLI or Dashboard.
 */
export function logEvent(
  type: string, 
  metadata: { id?: string; author?: string; type?: string; [key: string]: any },
  level: LogLevel = LogLevel.INFO
): void {
  const timestamp = new Date().toISOString();
  const targetId = metadata.id || 'unknown-id';
  const author = metadata.author ? ` | u/${metadata.author}` : '';
  const contentType = metadata.type ? ` [${metadata.type}]` : '';

  const prefix = `[VeyraScanner][${level}]`;
  const message = `${prefix} ${type}${contentType}: ${targetId}${author}`;

  switch (level) {
    case LogLevel.ERROR:
      console.error(message, metadata);
      break;
    case LogLevel.WARN:
      console.warn(message);
      break;
    case LogLevel.DEBUG:
      // Devvit logs often aggregate, so we use console.log for debug but prefix it
      console.log(`[DEBUG] ${message}`);
      break;
    default:
      console.log(message);
  }
}

/**
 * Convenience wrapper for logging ingestion successes.
 */
export function logIngestion(metadata: any): void {
  logEvent('INGEST_SUCCESS', metadata, LogLevel.INFO);
}

/**
 * Convenience wrapper for logging scanning errors.
 */
export function logScannerError(error: Error, context: string, id?: string): void {
  logEvent(`ERROR_${context}`, { id, errorMessage: error.message }, LogLevel.ERROR);
}