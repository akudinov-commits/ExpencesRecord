import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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
  expect((await screen.findByText('12.00 KZT')).closest('li')).toHaveTextContent('Food');
  expect(screen.getByText('0.00 KZT')).toBeVisible();
  expect(screen.getByText('-5.00 KZT')).toBeVisible();
  expect(screen.getByText('Unavailable')).toBeVisible();
  expect(screen.getByLabelText('Period')).toHaveValue('year');
  expect(fetcher).toHaveBeenCalledWith('/api/expense-statistics?year=2026&period=year&view=category',expect.anything());
});

test('pie labels every positive category and connects small and long labels to their own slices', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const categories = [
    { label: 'Food', amount: 100 },
    { label: 'Очень длинная категория продуктов', amount: 1 },
    { label: '交通費 and travel', amount: 1 },
    { label: 'Zero', amount: 0 },
    { label: 'Missing', amount: null },
  ];
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    return query.get('view') === 'category'
      ? json({ availableYears: [2026], year: 2026, period: '11', data: { currency: 'KZT', categories } })
      : json(response(2026, '11'));
  }));
  await open();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  await screen.findByText('100.00 KZT');
  const chart = document.querySelector('.statistics-pie-labeled');
  expect(chart).toHaveAttribute('aria-hidden', 'true');
  const labels = chart!.querySelectorAll('[data-slice-label]');
  expect(Array.from(labels, label => label.textContent).sort()).toEqual(categories.slice(0, 3).map(item => item.label).sort());
  expect(chart!.querySelectorAll('[data-slice-leader]')).toHaveLength(2);
  expect(screen.getByText('Zero')).toBeVisible();
  expect(screen.getByText('Missing')).toBeVisible();
});

test('crowded pie keeps all positive names in separate rows with a leader for each', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const categories = Array.from({ length: 18 }, (_, index) => ({ label: `Категория ${index + 1} — extended name`, amount: 1 }));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    return query.get('view') === 'category'
      ? json({ availableYears: [2026], year: 2026, period: '11', data: { currency: 'KZT', categories } })
      : json(response(2026, '11'));
  }));
  await open();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  await screen.findAllByText('1.00 KZT');
  const chart = document.querySelector('.statistics-pie-labeled')!;
  const labels = Array.from(chart.querySelectorAll('[data-slice-label]'));
  expect(labels.map(label => label.textContent).sort()).toEqual(categories.map(category => category.label).sort());
  expect(chart.querySelectorAll('[data-slice-leader]')).toHaveLength(categories.length);
  for (const side of ['left', 'right']) {
    const rows = Array.from(chart.querySelectorAll('[data-slice-lane=' + side + '] text'), label => Number(label.getAttribute('y')));
    expect(rows.every((row, index) => index === 0 || row - rows[index - 1]! >= 18)).toBe(true);
  }
});

test('crowded pie routes labels in separate side lanes without a shared leader trunk', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const categories = Array.from({ length: 12 }, (_, index) => ({ label: `Category ${index + 1}`, amount: 1 }));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    return query.get('view') === 'category'
      ? json({ availableYears: [2026], year: 2026, period: '11', data: { currency: 'KZT', categories } })
      : json(response(2026, '11'));
  }));
  await open();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  await screen.findAllByText('1.00 KZT');
  const chart = document.querySelector('.statistics-pie-labeled')!;
  const left = chart.querySelectorAll('[data-slice-lane="left"]');
  const right = chart.querySelectorAll('[data-slice-lane="right"]');
  expect(left.length).toBeGreaterThan(0);
  expect(right.length).toBeGreaterThan(0);
  for (const lane of [left, right]) {
    const rows = Array.from(lane, item => Number(item.querySelector('text')!.getAttribute('y')));
    expect(rows.every((row, index) => index === 0 || row > rows[index - 1]!)).toBe(true);
    for (const item of lane) expect(item.querySelector('polyline')!.getAttribute('points')!.trim().split(/\s+/)).toHaveLength(3);
  }
});

test('balances clustered callouts around a dominant directly labeled category', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const categories = [{ label: 'Supermarket', amount: 900 }, ...Array.from({ length: 19 }, (_, index) => ({ label: `Other ${index + 1}`, amount: 5 }))];
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    return query.get('view') === 'category'
      ? json({ availableYears: [2026], year: 2026, period: '11', data: { currency: 'KZT', categories } })
      : json(response(2026, '11'));
  }));
  await open();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  await screen.findByText('900.00 KZT');
  const chart = document.querySelector('.statistics-pie-labeled')!;
  const left = chart.querySelectorAll('[data-slice-lane="left"]').length;
  const right = chart.querySelectorAll('[data-slice-lane="right"]').length;
  expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
  expect(chart.querySelector('.statistics-pie-inline')).toHaveTextContent('Supermarket');
  expect(left + right).toBe(19);
});

test('keeps fitting Cyrillic words whole and associates each leader with its slice color', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const categories = [{ label: 'Семейные книги', amount: 1 }, { label: 'Книги', amount: 1 }, { label: 'Food', amount: 1 }];
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    return query.get('view') === 'category'
      ? json({ availableYears: [2026], year: 2026, period: '11', data: { currency: 'KZT', categories } })
      : json(response(2026, '11'));
  }));
  await open();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  await screen.findAllByText('1.00 KZT');
  const chart = document.querySelector('.statistics-pie-labeled')!;
  const family = Array.from(chart.querySelectorAll('[data-slice-lane]')).find(item => item.textContent === 'Семейные книги')!;
  expect(Array.from(family.querySelectorAll('tspan'), item => item.textContent)).toContain('Семейные ');
  const book = Array.from(chart.querySelectorAll('[data-slice-lane]')).find(item => item.textContent === 'Книги')!;
  expect(book.querySelectorAll('tspan')).toHaveLength(1);
  const list = document.querySelectorAll('.statistics-category-list li');
  for (const category of categories) {
    const lane = Array.from(chart.querySelectorAll('[data-slice-lane]')).find(item => item.textContent === category.label)!;
    const row = Array.from(list).find(item => item.querySelector('.statistics-category-label')?.textContent === category.label)!;
    const swatch = row.querySelector<HTMLElement>('.statistics-category-swatch')!;
    expect(lane.querySelector<SVGElement>('polyline')!.style.stroke).toBe(swatch.style.backgroundColor);
    expect(lane.querySelector<SVGElement>('circle')!.style.fill).toBe(swatch.style.backgroundColor);
  }
});

test('sorts category amounts stably in either direction and retains the choice across periods', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  const categories = [
    { label: 'Zero', amount: 0 }, { label: 'First tie', amount: 10 },
    { label: 'Missing', amount: null }, { label: 'Negative', amount: -5 },
    { label: 'Second tie', amount: 10 }, { label: 'Largest', amount: 50 },
  ];
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    return query.get('view') === 'category'
      ? json({ availableYears: [2026], year: 2026, period: query.get('period'), data: { currency: 'KZT', categories } })
      : json(response(2026, '11'));
  }));
  await open();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  await screen.findByText('50.00 KZT');
  const rowNames = () => Array.from(document.querySelectorAll('.statistics-category-list li .statistics-category-label'), row => row.textContent);
  const swatch = (name: string) => Array.from(document.querySelectorAll('.statistics-category-list li')).find(row => row.querySelector('.statistics-category-label')?.textContent === name)!.querySelector<HTMLElement>('.statistics-category-swatch')!.style.backgroundColor;
  expect(screen.getByLabelText('Sort by amount')).toHaveValue('highest');
  expect(rowNames()).toEqual(['Largest', 'First tie', 'Second tie', 'Zero', 'Negative', 'Missing']);
  const chart = document.querySelector('.statistics-pie')!.getAttribute('style');
  const largestColor = swatch('Largest');
  const tieColor = swatch('First tie');
  fireEvent.change(screen.getByLabelText('Sort by amount'), { target: { value: 'lowest' } });
  expect(rowNames()).toEqual(['Negative', 'Zero', 'First tie', 'Second tie', 'Largest', 'Missing']);
  expect(swatch('Largest')).toBe(largestColor);
  expect(swatch('First tie')).toBe(tieColor);
  expect(document.querySelector('.statistics-pie')!.getAttribute('style')).toBe(chart);
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: 'year' } });
  await waitFor(() => expect(screen.getByLabelText('Sort by amount')).toHaveValue('lowest'));
  expect(rowNames()).toEqual(['Negative', 'Zero', 'First tie', 'Second tie', 'Largest', 'Missing']);
  fireEvent.change(screen.getByLabelText('Sort by amount'), { target: { value: 'highest' } });
  expect(rowNames()).toEqual(['Largest', 'First tie', 'Second tie', 'Zero', 'Negative', 'Missing']);
});

test('shows CHF totals and rate explanations for month and year', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const q = new URL(String(url), 'http://localhost').searchParams;
    const period = q.get('period')!;
    return json({...response(2026,period),data:{...response(2026,period).data,chf:period === 'year' ? {total:42,core:0,ticketsAndHotels:3} : {total:0}}});
  }));
  await open();
  expect(await screen.findByText('0.00 CHF')).toBeVisible();
  expect(screen.getByText(/monthly rate.*excludes.*adjustment/i)).toBeVisible();
  fireEvent.change(screen.getByLabelText('Period'),{target:{value:'year'}});
  expect(await screen.findByText('42.00 CHF')).toBeVisible();
  expect(screen.getByText(/core spending/i)).toHaveTextContent('0.00 CHF');
  expect(screen.getByText(/tickets and hotels/i)).toHaveTextContent('3.00 CHF');
  expect(screen.getByText(/year-summary rate.*differ.*monthly/i)).toBeVisible();
});

test('malformed optional CHF leaves the KZT total usable', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({...response(2026,'11'),data:{...response(2026,'11').data,chf:{total:'invalid'}}})));
  await open();
  expect(await screen.findByText('99.25 KZT')).toBeVisible();
});

test('annual category currency selector preserves chart and sort order', async () => {
  vi.setSystemTime(new Date(2026,10,27,12));
  vi.stubGlobal('fetch',vi.fn(async (url:string|URL|Request)=>{const q=new URL(String(url),'http://localhost').searchParams; const period=q.get('period')!; return q.get('view')==='category' ? json({availableYears:[2026],year:2026,period,data:{currency:'KZT',categories:[{label:'Food',amount:20,chfAmount:5},{label:'Zero',amount:0,chfAmount:0},{label:'Bad',amount:-4,chfAmount:'invalid'},{label:'Missing',amount:null,chfAmount:null}]}}) : json(response(2026,period));}));
  await open(); fireEvent.change(screen.getByLabelText('Period'),{target:{value:'year'}}); fireEvent.change(screen.getByLabelText('View'),{target:{value:'category'}});
  await screen.findByText('20.00 KZT'); const chart=document.querySelector('.statistics-pie')!.getAttribute('style'); const rows=()=>Array.from(document.querySelectorAll('.statistics-category-list .statistics-category-label'),x=>x.textContent);
  const before=rows();
  const section = within(screen.getByRole('region',{name:'Statistics'}));
  expect(section.getByLabelText('Currency')).toHaveValue('KZT'); fireEvent.change(section.getByLabelText('Currency'),{target:{value:'CHF'}});
  expect(screen.getByText('5.00 CHF')).toBeVisible(); expect(screen.getByText('0.00 CHF')).toBeVisible(); expect(screen.getByText(/annual.*rate/i)).toBeVisible();
  expect(document.querySelector('.statistics-pie')!.getAttribute('style')).toBe(chart); expect(rows()).toEqual(before);
  fireEvent.change(screen.getByLabelText('Period'),{target:{value:'11'}}); await screen.findByText('20.00 KZT'); expect(section.queryByLabelText('Currency')).toBeNull();
});

test('annual time chart selects CHF with independent headline and matching signed, zero and missing points', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    const period = query.get('period')!;
    const value = response(2026, period);
    return json(period === 'year' ? { ...value, data: { ...value.data, chf: { total: 88 }, chfPoints: value.data.points.map((point, index) => ({ ...point, amount: [0, -2, null, 3][index] })) } } : value);
  }));
  await open(); await screen.findByText('99.25 KZT');
  expect(within(screen.getByRole('region', { name: 'Statistics' })).queryByLabelText('Currency')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: 'year' } });
  const selector = await within(screen.getByRole('region', { name: 'Statistics' })).findByLabelText('Currency');
  fireEvent.change(selector, { target: { value: 'CHF' } });
  expect(screen.getByText('88.00 CHF')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Jan · 0.00 CHF' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Feb · -2.00 CHF' }));
  expect(screen.getByText('Feb · -2.00 CHF')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Mar · Unavailable' })).toBeVisible();
  fireEvent.change(selector, { target: { value: 'KZT' } });
  expect(screen.getByText('99.25 KZT')).toBeVisible();
});

test('invalid or unavailable annual CHF points preserve the base chart', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  let invalid = true;
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams; const period = query.get('period')!;
    const value = response(2026, period);
    const chfPoints = value.data.points.map(point => ({ ...point, amount: null }));
    if (invalid) chfPoints[0]!.key = 'wrong';
    return json({ ...value, data: { ...value.data, chfPoints } });
  }));
  await open(); await screen.findByText('99.25 KZT');
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: 'year' } });
  await screen.findByRole('button', { name: 'Jan · 12.50 KZT' });
  expect(within(screen.getByRole('region', { name: 'Statistics' })).queryByLabelText('Currency')).not.toBeInTheDocument();
  invalid = false;
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: '11' } });
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: 'year' } });
  await screen.findByRole('button', { name: 'Jan · 12.50 KZT' });
  expect(within(screen.getByRole('region', { name: 'Statistics' })).queryByLabelText('Currency')).not.toBeInTheDocument();
});

test('annual CHF chart remains selectable when the separate headline is unavailable', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const period = new URL(String(url), 'http://localhost').searchParams.get('period')!;
    const value = response(2026, period);
    return json({ ...value, data: { ...value.data, chfPoints: value.data.points.map(point => ({ ...point, amount: 0 })) } });
  }));
  await open(); await screen.findByText('99.25 KZT');
  fireEvent.change(screen.getByLabelText('Period'), { target: { value: 'year' } });
  const selector = await within(screen.getByRole('region', { name: 'Statistics' })).findByLabelText('Currency');
  fireEvent.change(selector, { target: { value: 'CHF' } });
  expect(screen.getByText('Unavailable')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Jan · 0.00 CHF' })).toBeVisible();
});

test('statistics displays two decimals while bar geometry and category order retain precision', async () => {
  vi.setSystemTime(new Date(2026, 10, 27, 12));
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request) => {
    const query = new URL(String(url), 'http://localhost').searchParams;
    if (query.get('view') === 'category') return json({ availableYears: [2026], year: 2026, period: '11', data: { currency: 'KZT', categories: [{ label: 'Smaller', amount: 1.231 }, { label: 'Larger', amount: 1.234 }] } });
    const value = response(2026, '11', [1.231, 1.234, -1234567.899, 0]);
    value.data.total = 1234567.896; return json(value);
  }));
  await open(); expect(await screen.findByText('1,234,567.90 KZT')).toBeVisible();
  const bars = screen.getAllByRole('button', { name: /Nov · 1.23 KZT/ });
  expect(bars).toHaveLength(2); expect(bars[0]!.querySelector('span')!.style.height).not.toBe(bars[1]!.querySelector('span')!.style.height);
  expect(screen.getByRole('button', { name: /3 Nov · -1,234,567.90 KZT/ })).toBeVisible();
  fireEvent.change(screen.getByLabelText('View'), { target: { value: 'category' } });
  const list = (await screen.findAllByText('Larger')).find(element => element.closest('ul'))!.closest('ul')!;
  expect(within(list).getAllByText('1.23 KZT')).toHaveLength(2);
  expect(within(list).getAllByRole('listitem').map(item => item.textContent)).toEqual(['Larger1.23 KZT', 'Smaller1.23 KZT']);
});
