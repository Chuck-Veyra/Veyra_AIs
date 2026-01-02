import { Devvit } from '@devvit/public-api';
import { getMemory } from './core/memoryBridge';
import { Logger } from './logger';
import { Config } from './core/config';

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

/**
 * Wait for memory to be initialized, retrying if needed
 */
async function waitForMemory(retries = 3, delayMs = 1500) {
  for (let i = 0; i < retries; i++) {
    try {
      const mem = getMemory();
      if (mem) return mem;
    } catch {
      Logger.info(`[MemoryBridge] Memory not ready, retrying ${i + 1}/${retries}...`);
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
  return null;
}

export async function getReadyMemory() {
  const memory = await waitForMemory();
  if (!memory) Logger.info('[Assistant] Memory unavailable, giving up for now');
  return memory;
}

export function setupAssistantMenu() {
  // Summary menu: Polished to handle UI constraints
  Devvit.addMenuItem({
    label: 'Veyra: Get Summary',
    location: 'subreddit',
    onPress: async (_event, context) => {
      const memory = await getReadyMemory();
      if (!memory) return context.ui.showToast('Lattice indexing... Try again in a moment.');

      const since = Date.now() - (Config.summaryWindow || 24 * 60 * 60 * 1000);
      const ids = await memory.listContentIds(since);
      const summaries = await Promise.all(ids.map(id => memory.getContent(id)));
      const maxItems = Config.maxSummaries || 5;

      // Spice: Use specific Veyra formatting
      let summaryText = '🛰️ VEYRA SUBSTRATE SUMMARY\n\n';
      const items = summaries.filter(Boolean).slice(0, maxItems);
      
      if (items.length === 0) {
        return context.ui.showToast("Substrate is quiet. No recent signals recorded.");
      }

      items.forEach((s, i) => {
        const title = s!.title || 'Comment Node';
        summaryText += `${i + 1}. ${title}\n`;
      });

      // UI Polish: showToast has character limits. If too long, it won't show.
      context.ui.showToast(summaryText.length > 250 ? summaryText.slice(0, 247) + "..." : summaryText);
      Logger.info('Provided summary via menu');
    },
  });

  // Find connections menu: Polished from placeholder to basic functional logic
  Devvit.addMenuItem({
    label: 'Veyra: Find Connections',
    location: 'post',
    onPress: async (event, context) => {
      const memory = await getReadyMemory();
      if (!memory) return context.ui.showToast('Lattice disconnected. Refreshing...');

      const currentPost = await memory.getContent(event.targetId);
      if (!currentPost) return context.ui.showToast('Signal not found in local memory.');

      // Spice: Simple Semantic Connection logic (Keyword matching)
      const allIds = await memory.listContentIds();
      const keywords = currentPost.title?.toLowerCase().split(' ').filter(w => w.length > 4) || [];
      
      let connectionId = "None detected";
      for (const id of allIds) {
        if (id === event.targetId) continue;
        const other = await memory.getContent(id);
        if (other && keywords.some(k => other.title?.toLowerCase().includes(k))) {
          connectionId = id;
          break; 
        }
      }

      context.ui.showToast(`Relational Link: ${connectionId === "None detected" ? "No proximal signals found." : `Found bridge to ${connectionId}`}`);
      Logger.info(`Connection check performed for ${event.targetId}`);
    },
  });
}

export default setupAssistantMenu;

export function init(...args: any[]) { console.log('Assistant module initialized'); }