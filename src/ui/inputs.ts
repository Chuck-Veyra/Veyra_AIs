/**
 * Dynamic hooks and registry for UI Input components.
 */

export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

// Registry for input creation functions to allow extensibility
const inputRegistry: Record<string, (options: InputOptions) => HTMLElement> = {};

export type InputType = 'text' | 'number' | 'checkbox' | 'select' | string;

export interface InputOptions {
  label: string;
  name: string;
  type: InputType;
  defaultValue?: string | number | boolean;
  options?: string[]; // for select
  placeholder?: string;
  className?: string;
}

/**
 * Core factory function for creating UI inputs.
 * Uses a registry-based approach for easy expansion.
 */
export function createInput(options: InputOptions): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.classList.add('input-wrapper');
  if (options.className) wrapper.classList.add(options.className);

  const label = document.createElement('label');
  label.textContent = options.label;
  label.setAttribute('for', options.name);
  wrapper.appendChild(label);

  let inputElement: HTMLElement;

  // Check if a custom creator is registered for this type
  if (inputRegistry[options.type]) {
    inputElement = inputRegistry[options.type](options);
  } else {
    // Fallback to default browser input
    inputElement = document.createElement('input');
    (inputElement as HTMLInputElement).name = options.name;
    (inputElement as HTMLInputElement).type = 'text';
  }

  inputElement.id = options.name;
  wrapper.appendChild(inputElement);
  
  return wrapper;
}

/**
 * Registers default input handlers
 */
function registerDefaults() {
  // Standard text and number inputs
  const createStandard = (options: InputOptions) => {
    const el = document.createElement('input');
    el.type = options.type;
    el.name = options.name;
    el.value = String(options.defaultValue ?? '');
    if (options.placeholder) el.placeholder = options.placeholder;
    return el;
  };

  inputRegistry['text'] = createStandard;
  inputRegistry['number'] = createStandard;

  // Checkbox inputs
  inputRegistry['checkbox'] = (options: InputOptions) => {
    const el = document.createElement('input');
    el.type = 'checkbox';
    el.name = options.name;
    el.checked = Boolean(options.defaultValue);
    return el;
  };

  // Select dropdowns
  inputRegistry['select'] = (options: InputOptions) => {
    const el = document.createElement('select');
    el.name = options.name;
    options.options?.forEach(opt => {
      const option = document.createElement('option');
      option.value = opt;
      option.textContent = opt;
      if (opt === options.defaultValue) option.selected = true;
      el.appendChild(option);
    });
    return el;
  };
}

/**
 * Initializes the input subsystem.
 */
export function init() {
  console.log('[UI] Initializing Input Registry...');
  registerDefaults();
}

export default createInput;