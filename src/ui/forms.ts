// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

import { Devvit, type FormField } from '@devvit/public-api';

/**
 * Interface for generic form submission data
 */
export interface FormSubmission {
  values: Record<string, string | number | boolean | string[] | undefined>;
}

/**
 * Creates and registers a standard Devvit form.
 * Note: In Devvit, useForm and createForm are ideally called during 
 * the initial render or setup phase.
 */
export const createStandardForm = (
  title: string,
  fields: FormField[],
  onSave: (values: Record<string, any>, context: any) => Promise<void> | void,
  options: { acceptLabel?: string; cancelLabel?: string; description?: string } = {}
) => {
  try {
    return Devvit.createForm(
      () => ({
        title,
        description: options.description,
        fields,
        acceptLabel: options.acceptLabel || 'Submit',
        cancelLabel: options.cancelLabel || 'Cancel',
      }),
      async (values, context) => {
        try {
          await onSave(values, context);
        } catch (err) {
          console.error(`[Forms: ${title}] Error in onSubmit handler:`, err);
        }
      }
    );
  } catch (err) {
    console.error(`[Forms: ${title}] Failed to initialize form:`, err);
    throw err;
  }
};

/**
 * Specific factory for a simple toggle/boolean form
 */
export const createToggleForm = (
  title: string,
  label: string,
  onSave: (enabled: boolean, context: any) => Promise<void> | void
) => {
  return createStandardForm(
    title,
    [{ name: 'enabled', label, type: 'boolean', defaultValue: false }],
    (values, context) => onSave(!!values.enabled, context)
  );
};

export function init() {
  console.log('[Forms] Module initialized');
}