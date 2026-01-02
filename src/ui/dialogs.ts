// --- Dynamic hooks scaffold ---
export const hooks: Record<string, any> = {};
export const registerHook = (key: string, value: any) => { hooks[key] = value; };
export const getHook = (key: string) => hooks[key];

import { Devvit, FormField } from '@devvit/public-api';
import { showToast } from './toasts';

/**
 * Interface for the confirmation form values
 */
interface ConfirmationValues {
  confirm: boolean;
}

/**
 * Shows a confirmation dialog to the user via a Devvit Form.
 * Note: Devvit forms are handled via hooks/triggers in the main App component.
 */
export const showConfirmationDialog = async (
  context: any, // Devvit UI context
  message: string,
  title = 'Confirm Action'
): Promise<void> => {
  try {
    // We notify the user what they are about to confirm
    showToast(context, message, 'neutral');

    // Define the form structure
    const confirmationForm = Devvit.createForm(
      (data) => {
        return {
          title: title,
          description: message,
          fields: [
            {
              name: 'confirm',
              label: 'I understand and wish to proceed',
              type: 'boolean',
              defaultValue: false,
              required: true,
            },
          ] as FormField[],
          acceptLabel: 'Execute',
          cancelLabel: 'Cancel',
        };
      },
      async (values, ctx) => {
        const castedValues = values as ConfirmationValues;
        if (castedValues.confirm) {
          showToast(ctx, 'Action confirmed and queued.', 'success');
        } else {
          showToast(ctx, 'Action cancelled.', 'info');
        }
      }
    );

    await context.ui.showForm(confirmationForm);
  } catch (err) {
    console.error('[Dialogs] Error launching confirmation form:', err);
    showToast(context, 'Failed to open confirmation dialog.', 'error');
  }
};

/**
 * Utility to prompt for text input (e.g., manual memory injection or council overrides)
 */
export const showTextInputDialog = async (
  context: any,
  title: string,
  label: string,
  onSubmit: (text: string) => void
): Promise<void> => {
  const inputForm = Devvit.createForm(
    () => ({
      title,
      fields: [{ name: 'input', label: label, type: 'string', required: true }],
    }),
    (values) => {
      if (values.input) onSubmit(values.input as string);
    }
  );
  
  await context.ui.showForm(inputForm);
};

export function init() { 
  console.log('[Dialogs] Module initialized'); 
}