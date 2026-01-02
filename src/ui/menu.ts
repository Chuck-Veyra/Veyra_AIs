/**
 * UI Menu System for Veyra
 * Handles the registration of Reddit context menu items and subreddit-level actions.
 */

import { Devvit, EventContext } from '@devvit/public-api';
import { defaultCouncil } from './../identity/council';
import { Memory } from './../core/memory';
import { showToast } from './toasts';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Sets up the Devvit menu items.
 * These appear in the '...' overflow menus on Reddit.
 */
export const setupMenu = () => {
  // Subreddit-level action: Summarize recent activity
  Devvit.addMenuItem({
    label: 'Veyra: Get Summary',
    location: 'subreddit',
    description: 'Request a summary of community intelligence from the last 24 hours',
    onPress: async (_event, context: EventContext) => {
      try {
        const memory = new Memory(context.redis);
        const council = defaultCouncil(context, memory);
        
        // Look back 24 hours
        const timeframe = Date.now() - 24 * 60 * 60 * 1000;
        const contentIds = await memory.listContentIds(timeframe);
        
        if (!contentIds || contentIds.length === 0) {
          return showToast(context, 'Veyra: No significant content indexed in the last 24 hours.');
        }

        // Logic for triggering the council's collective summary would go here
        showToast(context, `Veyra Council is analyzing ${contentIds.length} recent data points...`);
      } catch (error) {
        console.error('[Menu Error]', error);
        showToast(context, 'Failed to retrieve summary. Check logs.');
      }
    },
  });

  // Post-level action: Find thematic connections
  Devvit.addMenuItem({
    label: 'Veyra: Find Connections',
    location: 'post',
    description: 'Find related threads and semantic links within this subreddit',
    onPress: async (event, context: EventContext) => {
      const targetId = event.targetId;
      if (!targetId) return;

      try {
        const memory = new Memory(context.redis);
        const post = await memory.getContent(targetId);

        if (!post) {
          return showToast(context, 'Veyra: This post has not been indexed yet.');
        }

        // Search for related vectors (placeholder for vector search logic)
        const connections = await memory.findSimilar(targetId, 5);
        
        if (connections.length === 0) {
          showToast(context, 'Veyra: No strong thematic connections found for this post.');
        } else {
          showToast(context, `Veyra: Found ${connections.length} related threads in memory.`);
        }
      } catch (error) {
        console.error('[Menu Error]', error);
        showToast(context, 'Error searching for connections.');
      }
    },
  });
};

/**
 * Initializes the menu subsystem.
 */
export function init() {
  console.log('[UI] Initializing Menu System...');
  setupMenu();
}

export default setupMenu;