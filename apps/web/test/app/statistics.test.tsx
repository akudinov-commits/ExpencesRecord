import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../../src/app/App.js';
import { deferred, expenseClient } from '../support/expenses.js';

const auth = { session: vi.fn().mockResolvedValue({ state: 'allowed', csrfToken: 'csrf' } as const), logout: vi.fn().mockResolvedValue('signed-out' as const) };
const response = (year: number, period: string, amounts: (number | null)[] = [12.5, 0, null, -5]) => ({ availableYears: [2025, 2026], year, period, data: { currency: 'KZT', total: 99.25, points: amounts.map((amount, i) => ({ key: period === 'year' ? `${year}-${String(i + 1).padStart(2, '0')}` : `${year}-${period}-${String(i + 1).padStart(2, '0')}`, amount })) } });
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
async function open() { render(<App client={auth} expenseClient={expenseClient()} />); await screen.findByRole('button', { name: 'Options' }); fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Statistics' })); }

test('Statistics preserves the draft and displays selectable monthly and annual values', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const fetcher = vi.fn(async (url: string | URL | Request) => { const query = new URL(String(url), 'http://localhost').searchParams; return json(response(Number(query.get('year')), query.get('period')!)); });
  vi.stubGlobal('fetch', fetcher);
  render(<App client={auth} expenseClient={expenseClient()} />);
  await screen.findByLabelText('Amount'); fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42' } });
  fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Statistics' }));
  expect(await screen.findByRole('heading', { name: 'Statistics' })).toBeVisible();
  expect(screen.getByLabelText('Period')).toHaveValue('11');
  expect(await screen.findByText('99.25 KZT')).toBeVisible();
  expect(fetcher).toHaveBeenCalledWith('/api/expense-statistics?year=2026&period=11', expect.objectContaining({ credentials: 'same-origin', cache: 'no-store' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next point' })); expect(screen.getByText(/2 Nov.*0.00 KZT/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Next point' })); expect(screen.getByText(/3 Nov.*unavailable/i)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /4 Nov.*-5.00 KZT/ })); expect(screen.getByText(/4 Nov.*-5.00 KZT/)).toBeVisible();
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: 'year' } });
  expect(await screen.findByText('Spending by month')).toBeVisible();
  fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2025' } });
  await waitFor(() => expect(fetcher).toHaveBeenCalledWith('/api/expense-statistics?year=2025&period=year', expect.anything()));
  fireEvent.click(screen.getByRole('button', { name: 'Back' })); expect(screen.getByLabelText('Amount')).toHaveValue('42');
});

test('Statistics offers retry, unavailable data and ignores stale responses', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const pending = deferred<Response>();
  const fetcher = vi.fn().mockResolvedValueOnce(json({}, 503)).mockReturnValueOnce(pending.promise).mockResolvedValueOnce(json({ availableYears: [2025], year: 2026, period: '10', data: null }));
  vi.stubGlobal('fetch', fetcher); await open();
  expect(await screen.findByRole('alert')).toBeVisible(); fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: '10' } });
  expect(await screen.findByText('No totals available')).toBeVisible(); expect(screen.getByLabelText('Year')).toBeVisible();
  await act(async () => pending.resolve(json(response(2026, '11')))); expect(screen.getByText('No totals available')).toBeVisible();
});

test('rejects malformed statistics responses before displaying amounts', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const malformed = response(2026, '11'); malformed.data.points[0]!.key = '2026-11-99';
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(malformed)));
  await open(); expect(await screen.findByRole('alert')).toHaveTextContent('Could not load totals');
});

test('Back from Statistics restores Settings and Home returns to entry', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(response(2026, '11'))));
  render(<App client={auth} expenseClient={expenseClient()} />);
  await screen.findByRole('button', { name: 'Options' });
  fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
  fireEvent.click(screen.getByRole('button', { name: 'Options' })); fireEvent.click(screen.getByRole('button', { name: 'Statistics' }));
  await screen.findByRole('heading', { name: 'Statistics' }); fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Settings' })).toBeVisible(); fireEvent.click(screen.getByRole('button', { name: 'Home' }));
  expect(screen.getByRole('heading', { name: 'Add an expense' })).toBeVisible();
});

test('keeps year selection available after choosing the sole configured prior year', async () => {
  vi.setSystemTime(new Date(2027, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => { const query = new URL(String(url), 'http://localhost').searchParams; const year = Number(query.get('year')); const period = query.get('period')!; return json({ availableYears: [2026], year, period, data: null }); }));
  await open(); await screen.findByText('No totals available');
  fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2026' } });
  await waitFor(() => expect(screen.getByLabelText('Year')).toHaveValue('2026'));
  expect(screen.getByLabelText('Year')).toBeVisible();
});
test('category view preserves period and shows exact positive, zero, negative and unavailable amounts', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const fetcher = vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    if (query.get('view') === 'category') return json({availableYears:[2025,2026],year:Number(query.get('year')),period:query.get('period'),data:{currency:'KZT',categories:[{label:'Food',amount:12},{label:'Zero',amount:0},{label:'Adjustment',amount:-5},{label:'Missing',amount:null}]}});
    return json(response(Number(query.get('year')),query.get('period')!));
  });
  vi.stubGlobal('fetch',fetcher);
  await open();
  await screen.findByText('99.25 KZT');
  fireEvent.change(screen.getByLabelText('Period'),{target:{value:'year'}});
  fireEvent.change(screen.getByLabelText('View'),{target:{value:'category'}});
  expect(await screen.findByText('Food')).toBeVisible();
  expect(screen.getByText('0.00 KZT')).toBeVisible();
  expect(screen.getByText('-5.00 KZT')).toBeVisible();
  expect(screen.getByText('Unavailable')).toBeVisible();
  expect(screen.getByLabelText('Period')).toHaveValue('year');
  expect(fetcher).toHaveBeenCalledWith('/api/expense-statistics?year=2026&period=year&view=category',expect.anything());
});
