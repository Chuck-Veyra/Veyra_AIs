/**
 * A standardized logging utility for the Commenting module.
 * Wraps console methods to provide consistent prefixing and formatting.
 */
export const Logger = {
  /**
   * Logs general information about the application state and decision flow.
   */
  info: (msg: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const payload = data ? ` | Data: ${JSON.stringify(data)}` : '';
    console.log(`[${timestamp}][Commenting][INFO] ${msg}${payload}`);
  },

  /**
   * Logs warnings for non-critical issues or skipped actions.
   */
  warn: (msg: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const payload = data ? ` | Data: ${JSON.stringify(data)}` : '';
    console.warn(`[${timestamp}][Commenting][WARN] ${msg}${payload}`);
  },

  /**
   * Logs critical errors, API failures, or logic exceptions.
   */
  error: (msg: string, error?: any) => {
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
    const stack = error instanceof Error && error.stack ? `\nStack: ${error.stack}` : '';
    console.error(`[${timestamp}][Commenting][ERROR] ${msg} | Details: ${errorMessage}${stack}`);
  },
};