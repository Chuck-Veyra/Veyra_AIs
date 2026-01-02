import { Devvit } from '@devvit/public-api';

/**
 * UI Render & Panels System for Devvit
 * Provides standardized layout components for Custom Posts.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

export interface PanelOptions {
  title: string;
  content: string | JSX.Element;
  collapsible?: boolean;
  onToggle?: () => void;
  isCollapsed?: boolean;
}

/**
 * A standard UI container for modular content.
 * Designed for use within Devvit Custom Post blocks.
 */
export const Panel = (options: PanelOptions): JSX.Element => {
  const { title, content, collapsible, isCollapsed, onToggle } = options;

  return (
    <vstack 
      gap="small" 
      padding="medium" 
      border="thin" 
      cornerRadius="medium"
      borderColor="#e5e7eb"
    >
      <hstack alignment="middle space-between" width="100%">
        <text weight="bold" size="medium">{title}</text>
        
        {collapsible && (
          <button 
            appearance="ghost" 
            size="small" 
            onPress={onToggle}
          >
            {isCollapsed ? 'Show' : 'Hide'}
          </button>
        )}
      </hstack>

      {!isCollapsed && (
        <vstack padding="small">
          {typeof content === 'string' ? (
            <text wrap>{content}</text>
          ) : (
            content
          )}
        </vstack>
      )}
    </vstack>
  );
};

/**
 * Initializes the UI rendering subsystem.
 */
export function init(...args: any[]) {
  console.log('[UI] Render system initialized');
  
  // Register the Panel component in the hook system for global accessibility
  registerHook('ui.Panel', Panel);
}