import { fireEvent, screen, waitFor, within } from '@testing-library/react';
export async function waitForPicker() { await waitFor(() => { if ((screen.getByLabelText('Category') as HTMLButtonElement).disabled) throw new Error('Category is loading'); }); }
export function choosePicker(label: string, value: string) {
  fireEvent.click(screen.getByRole('combobox', { name: label }));
  const option = within(screen.getByRole('listbox')).getAllByRole('option').find(item => item.getAttribute('data-value') === value);
  if (!option) throw new Error(`Missing ${label} option ${value}`);
  fireEvent.click(option);
}
