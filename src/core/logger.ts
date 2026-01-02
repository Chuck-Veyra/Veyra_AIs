/**
 * Log Levels defined for system-wide consistency
 */
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

/**
 * Standard Logger for the Veyra Core.
 * Provides formatted console output and structured debugging.
 */
export class Logger {
  private static format(level: LogLevel, msg: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${msg}`;
  }

  /**
   * General information for system tracking
   */
  static info(msg: string): void {
    console.log(this.format('INFO', msg));
  }

  /**
   * Warnings for non-critical issues that might need attention
   */
  static warn(msg: string): void {
    console.warn(this.format('WARN', msg));
  }

  /**
   * Critical failures that require immediate attention
   */
  static error(msg: string, error?: any): void {
    console.error(this.format('ERROR', msg));
    if (error) {
      console.error(error);
    }
  }

  /**
   * Detailed debugging data, typically suppressed in production
   */
  static debug(obj: any, label?: string): void {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [DEBUG]${label ? ` ${label}` : ''}:`;
    
    // Check if we are in a production environment to potentially skip debug logs
    if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') {
      return;
    }

    if (typeof obj === 'string') {
      console.debug(`${prefix} ${obj}`);
    } else {
      console.debug(prefix, obj);
    }
  }
}

/**
 * Convenience alias for standard logging
 */
export const logger = Logger;

/**
 * Initialization function for the core module orchestration
 */
export function init(...args: any[]): void {
  Logger.info('Logger system initialized.');
}

export default Logger;