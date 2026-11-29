import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import App from '../../src/app/App.js';
import { deferred, expenseClient, preview } from '../support/expenses.js';
import type { ApiResult, ExpensePreview } from '../../src/api/expenses.js';

function setup() {
  const auth = { session: vi.fn().mockResolvedValue({ state: 'allowed', csrfToken: 'csrf' } as const), logout: vi.fn().mockResolvedValue('signed-out' as const) };
  const expenses = expenseClient(); render(<App client={auth} expenseClient={expenses} />); return { auth, expenses };
}
async function fill() {
  await screen.findByRole('option', { name: 'Supermarket' });
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'groceries' } });
  fireEvent.change(screen.getByLabelText('Currency'), { target: { value: 'AED' } });
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '5' } });
}
function settings() { fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Settings' })); }
test('Settings round trip preserves Add review and Home returns to draft', async () => {
  const { expenses } = setup(); await fill(); fireEvent.click(screen.getByRole('button', { name: 'Add amount' })); fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '10' } }); fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
  await screen.findByRole('heading', { name: 'Review expense' }); settings(); expect(screen.getByRole('heading', { name: 'Settings' })).toHaveFocus(); fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Review expense' })).toHaveFocus(); fireEvent.click(screen.getByRole('button', { name: 'Home' })); expect(screen.getByRole('button',{name:'Remove 10 AED'})).toBeVisible(); expect(expenses.preview).toHaveBeenCalledOnce(); expect(expenses.save).not.toHaveBeenCalled();
});
test('pending Add preview blocks Home, Settings and logout through its automatic save', async () => {
  const { auth, expenses } = setup(); const pending = deferred<ApiResult<ExpensePreview>>(); const saving=deferred<Awaited<ReturnType<typeof expenses.save>>>(); expenses.preview.mockReturnValueOnce(pending.promise); expenses.save.mockReturnValueOnce(saving.promise); await fill(); fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
  expect(screen.getByRole('button', { name: 'Home' })).toBeDisabled(); expect(screen.getByRole('button', { name: 'Options' })).toBeDisabled(); fireEvent.click(screen.getByRole('button', { name: 'Options' })); expect(auth.logout).not.toHaveBeenCalled();
  await act(async () => pending.resolve({ state: 'ok', value: preview })); expect(expenses.save).toHaveBeenCalledOnce(); expect(screen.getByRole('button', { name: 'Options' })).toBeDisabled(); expect(screen.getByRole('button', { name: 'Home' })).toBeDisabled(); expect(auth.logout).not.toHaveBeenCalled(); await act(async()=>saving.resolve({state:'ok',value:{expense:'saved',comment:'not_requested'}})); expect(screen.getByRole('button', { name: 'Options' })).toBeEnabled();
});
test('pending logout blocks expense submission and failed logout retains draft', async () => {
  const { auth, expenses } = setup(); const pending = deferred<'failed'>(); auth.logout.mockReturnValueOnce(pending.promise); await fill(); fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled(); fireEvent.click(screen.getByRole('button', { name: 'Submit' })); expect(expenses.preview).not.toHaveBeenCalled();
  expect(screen.getByRole('status')).toHaveTextContent('Signing out');
  await act(async () => pending.resolve('failed')); expect(await screen.findByRole('alert')).toHaveTextContent('Could not sign out'); expect(screen.getByLabelText('Amount')).toHaveValue('5');
});
