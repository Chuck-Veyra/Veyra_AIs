/**
 * Veyra Configuration Engine
 * Manages defaults and provides a bridge to Reddit-side settings.
 */

export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

export interface VeyraSettings {
  noveltyThreshold: number;
  synthesisCron: string;
  postRateLimit: number;
  interactionDepth: number;
  testSubreddit: string;
  summaryWindow: number;
  maxSummaries: number;
}

export const defaultSettings: VeyraSettings = {
  noveltyThreshold: 0.8,
  synthesisCron: '0 */6 * * *',
  postRateLimit: 5,
  interactionDepth: 3,
  testSubreddit: 'Veyra_AI',
  summaryWindow: 24 * 60 * 60 * 1000, // 24 hours
  maxSummaries: 5,
};

/**
 * Global Config Accessor
 * In the future, this will use context.settings.get() to pull live data.
 */
export class Config {
  private static active: VeyraSettings = { ...defaultSettings };

  static get(key: keyof VeyraSettings): any {
    return this.active[key];
  }

  // Properties for shorthand access
  static get noveltyThreshold() { return this.get('noveltyThreshold'); }
  static get summaryWindow() { return this.get('summaryWindow'); }
  static get maxSummaries() { return this.get('maxSummaries'); }
  static get testSubreddit() { return this.get('testSubreddit'); }

  /**
   * Syncs the local config with Reddit Settings values
   */
  static async sync(context: any) {
    try {
      const settings = await context.settings.getAll();
      this.active = { ...this.active, ...settings };
    } catch (e) {
      // Fallback to defaults if settings aren't available yet
    }
  }
}

export function init(...args: any[]) { 
  console.log('[Config] Substrate parameters locked.'); 
}