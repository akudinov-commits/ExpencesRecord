import { choosePicker, waitForPicker } from '../support/pickers.js';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../../src/app/App.js';
import { deferred, expenseClient, preview } from '../support/expenses.js';
import { About } from '../../src/features/about/About.js';
import { publicationDate } from '../../src/features/about/release.js';
import type { ApiResult, ExpensePreview } from '../../src/api/expenses.js';

function setup() {
  const auth = { session: vi.fn().mockResolvedValue({ state: 'allowed', csrfToken: 'csrf' } as const), logout: vi.fn().mockResolvedValue('signed-out' as const) };
  const expenses = expenseClient(); render(<App client={auth} expenseClient={expenses} />); return { auth, expenses };
}
async function fill() {
  await waitForPicker();
  choosePicker('Category','groceries');
  choosePicker('Currency','AED');
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '5' } });
}
function settings() { fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Settings' })); }
test('Settings round trip preserves Add review and Home returns to draft', async () => {
  const { expenses } = setup(); await fill(); fireEvent.click(screen.getByRole('button', { name: 'Add amount' })); fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '10' } }); fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
  await screen.findByRole('heading', { name: 'Review expense' }); settings(); expect(screen.getByRole('heading', { name: 'Settings' })).toHaveFocus(); fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Review expense' })).toHaveFocus(); fireEvent.click(screen.getByRole('button', { name: 'Home' })); expect(screen.getByRole('button',{name:'Remove 10.00 AED'})).toBeVisible(); expect(expenses.preview).toHaveBeenCalledOnce(); expect(expenses.save).not.toHaveBeenCalled();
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

afterEach(() => vi.unstubAllEnvs());
test('About follows Sign out and returns to the preserved draft', async () => {
 const { auth }=setup(); await fill(); fireEvent.click(screen.getByRole('button',{name:'Options'}));
 const panel = document.querySelector<HTMLElement>('.app-navigation__panel')!; const buttons = within(panel).getAllByRole('button');
 expect(buttons.at(-2)).toHaveAccessibleName('Sign out'); expect(buttons.at(-1)).toHaveAccessibleName('About');
 const about=screen.getByRole('button',{name:'About'}); expect(about).toHaveClass('app-navigation__action--compact');
 expect(about.querySelector('[aria-hidden="true"]')).toHaveTextContent('ⓘ'); expect(buttons.at(-2)).not.toHaveClass('app-navigation__action--compact');
 fireEvent.click(screen.getByRole('button',{name:'About'})); expect(screen.getByRole('heading',{name:'About'})).toHaveFocus();
 expect(screen.getByText(/Version 2.6.0/)).toBeVisible(); expect(screen.getByText(/Publication pending/)).toBeVisible();
 expect(screen.getByText('A floating spinner shows when you save a new expense or edit an existing one. A brief checkmark confirms success, and warnings stay available if a save needs attention.')).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Back'})); expect(screen.getByLabelText('Amount')).toHaveValue('5'); expect(screen.getByRole('heading',{name:'Add an expense'})).toHaveFocus(); expect(auth.logout).not.toHaveBeenCalled();
});
test.each([['2026-12-06','6 December 2026'],['2024-02-29','29 February 2024'],['2025-02-29','Publication pending'],['2026-13-01','Publication pending'],['not-a-date','Publication pending'],['','Publication pending']])('About publication date %s displays %s', (value, expected) => { expect(publicationDate(value)).toBe(expected); });

test('About returns to Settings and Home closes About without losing the draft', async () => {
 setup(); await fill(); settings(); fireEvent.click(screen.getByRole('button',{name:'Options'})); fireEvent.click(screen.getByRole('button',{name:'About'}));
 fireEvent.click(screen.getByRole('button',{name:'Back'})); expect(screen.getByRole('heading',{name:'Settings'})).toHaveFocus();
 fireEvent.click(screen.getByRole('button',{name:'Options'})); fireEvent.click(screen.getByRole('button',{name:'About'})); fireEvent.click(screen.getByRole('button',{name:'Home'}));
 expect(screen.getByLabelText('Amount')).toHaveValue('5');
});

test('About renders an injected production publication date', () => {
 render(<About publishedOn="2026-12-06" onBack={()=>{}} />);
 expect(screen.getByText('Published 6 December 2026')).toBeVisible();
 const heading=screen.getByRole('heading',{name:'About'}); const back=screen.getByRole('button',{name:'Back'});
 expect(heading.parentElement).toBe(back.parentElement);
 expect(screen.getByText('Version 2.6.0').parentElement).toBe(screen.getByText('Published 6 December 2026').parentElement); expect(screen.getByText(/A floating spinner shows/)).toHaveTextContent('A floating spinner shows when you save a new expense or edit an existing one. A brief checkmark confirms success, and warnings stay available if a save needs attention.');
});
