/**
 * UI Panels System for Veyra
 * Handles the creation and management of modular dashboard components.
 */

// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

export interface PanelOptions {
  title: string;
  content: string | HTMLElement;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
}

/**
 * Represents a modular UI component in the Veyra interface.
 */
export class Panel {
  private options: PanelOptions;
  private isCollapsed: boolean;
  private element: HTMLElement | null = null;

  constructor(options: PanelOptions) {
    this.options = options;
    this.isCollapsed = !!options.defaultCollapsed;
  }

  /**
   * Toggles the collapsed state of the panel
   */
  public toggle(): void {
    if (!this.options.collapsible || !this.element) return;
    this.isCollapsed = !this.isCollapsed;
    this.element.classList.toggle('is-collapsed', this.isCollapsed);
    
    const body = this.element.querySelector('.panel-body') as HTMLElement;
    if (body) {
      body.style.display = this.isCollapsed ? 'none' : 'block';
    }
  }

  /**
   * Generates the DOM structure for the panel
   */
  render(): HTMLElement {
    const panel = document.createElement('div');
    panel.classList.add('veyra-panel');
    if (this.options.className) panel.classList.add(this.options.className);
    if (this.options.collapsible) panel.classList.add('collapsible');
    if (this.isCollapsed) panel.classList.add('is-collapsed');

    // Header Construction
    const header = document.createElement('div');
    header.classList.add('panel-header');
    
    const title = document.createElement('h3');
    title.textContent = this.options.title;
    header.appendChild(title);

    if (this.options.collapsible) {
      const toggleBtn = document.createElement('span');
      toggleBtn.classList.add('panel-toggle-icon');
      toggleBtn.innerHTML = '▾';
      header.appendChild(toggleBtn);
      header.style.cursor = 'pointer';
      header.addEventListener('click', () => this.toggle());
    }

    // Body Construction
    const body = document.createElement('div');
    body.classList.add('panel-body');
    if (this.isCollapsed) body.style.display = 'none';

    if (typeof this.options.content === 'string') {
      body.innerHTML = this.options.content; // Allow basic HTML strings
    } else {
      body.appendChild(this.options.content);
    }

    panel.appendChild(header);
    panel.appendChild(body);
    
    this.element = panel;
    return panel;
  }
}

/**
 * Initializes the panels subsystem.
 */
export function init(...args: any[]) {
  console.log('[UI] Panels subsystem initialized');
  // Optional: register default dashboard hooks here
  registerHook('ui.createPanel', (opts: PanelOptions) => new Panel(opts));
}