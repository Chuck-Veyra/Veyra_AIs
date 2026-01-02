// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Safely truncates strings for display in UI elements with character limits.
 */
export const truncate = (text: string | null | undefined, maxLength = 100): string => {
  if (!text) return '';
  const cleanText = text.replace(/\n/g, ' ').trim();
  return cleanText.length <= maxLength ? cleanText : cleanText.slice(0, maxLength).trim() + '...';
};

/**
 * Formats relative time (e.g., "5m ago") for space-constrained UI.
 */
export const formatRelativeTime = (timestamp: number | string | Date): string => {
  const ms = new Date(timestamp).getTime();
  const diff = Date.now() - ms;
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (day > 0) return `${day}d ago`;
  if (hr > 0) return `${hr}h ago`;
  if (min > 0) return `${min}m ago`;
  return 'just now';
};

/**
 * Generates a consistent color hex or identifier based on a string (e.g., username).
 * Useful for avatar backgrounds or name labels.
 */
export const getStringColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = ['#FF4500', '#7193FF', '#FFB745', '#45D191', '#D145A3', '#94E044'];
  return colors[Math.abs(hash) % colors.length];
};

/**
 * Validates Reddit-specific naming conventions for subreddits or users.
 */
export const isValidName = (name: string): boolean => {
  return /^[A-Za-z0-9_-]{3,20}$/.test(name);
};

/**
 * Safely executes a UI-driven action with standardized error handling.
 */
export async function safeUIAction(
  label: string,
  action: () => Promise<void> | void,
  context?: { ui: { showToast: (msg: string) => void } }
) {
  try {
    await action();
  } catch (err) {
    console.error(`[UI Action: ${label}] Error:`, err);
    if (context?.ui) {
      context.ui.showToast(`Failed to ${label.toLowerCase()}.`);
    }
  }
}

export function init() {
  console.log('[Helpers] UI Helper functions initialized');
}