import { Devvit, UI } from '@devvit/public-api';
import { Logger } from '../logger';

/**
 * Toast Notification System
 * Standardizes how messages are displayed to users across the app.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

export type ToastType = 'info' | 'success' | 'error' | 'warning';

/**
 * Core toast dispatcher.
 * Uses Devvit's built-in UI context to show temporary notifications.
 */
export const showToast = (
  ui: UI,
  message: string,
  type: ToastType = 'info'
) => {
  // Log the toast for administrative/debug tracking
  Logger.info(`[Toast:${type.toUpperCase()}] ${message}`);
  
  // Devvit's built-in toast method
  ui.showToast(message);
};

/**
 * Helper: Success Toast
 */
export const showSuccess = (ui: UI, message: string) => showToast(ui, message, 'success');

/**
 * Helper: Error Toast
 */
export const showError = (ui: UI, message: string) => {
  Logger.error(`UI Error: ${message}`);
  showToast(ui, message, 'error');
};

/**
 * Initializes the toast subsystem and registers hooks.
 */
export function init(..._args: any[]) {
  registerHook('ui.showToast', showToast);
  registerHook('ui.showSuccess', showSuccess);
  registerHook('ui.showError', showError);
  
  console.log('[UI] Toasts system initialized');
}