/**
 * UI System Types
 * Definitions for dynamic forms, dialogs, menus, and notification systems.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Metadata for generating dynamic configuration forms.
 */
export interface FormField {
  name: string;
  label: string;
  type: 'boolean' | 'string' | 'number';
  defaultValue?: any;
  min?: number; // Added for numeric engagement rules
  max?: number;
  placeholder?: string;
}

/**
 * Standardized response from modal or confirmation dialogs.
 */
export interface DialogResult {
  confirmed: boolean;
  data?: any; // To allow forms within dialogs to return values
}

/**
 * Contextual menu items for the automation interface.
 */
export interface MenuItemPayload {
  label: string;
  location: 'subreddit' | 'post' | 'comment';
  description?: string;
  actionId: string; // The identifier for the function to execute
}

/**
 * Notification types for system feedback.
 */
export type ToastType = 'info' | 'success' | 'error';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

/**
 * Global UI state management.
 */
export interface UIState {
  activeDialog: string | null;
  toasts: Toast[];
  isProcessing: boolean; // Global loading state
  sidebarOpen: boolean;
}

/**
 * Hook key definitions for UI registration.
 */
export const UI_HOOKS = {
  ON_DIALOG_OPEN: 'ui:onDialogOpen',
  ON_TOAST_TRIGGER: 'ui:onToastTrigger',
  ON_MENU_CLICK: 'ui:onMenuClick'
};