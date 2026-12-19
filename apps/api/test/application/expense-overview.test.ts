import { expect, test, vi } from 'vitest';
import { GetExpenseOverview } from '../../src/application/expense-overview.js';
import type { MappingConfiguration, SheetReader } from '../../src/application/ports/workbook.js';

test('returns mapped observations and authoritative totals for a synthetic month', async () => {
  const config: MappingConfiguration = { years: [{ year: 2099, spreadsheetId: 'synthetic', baseCurrency: 'KZT', months: [{ month: 1, sheetTitle: 'January', range: { startRow: 1, endRow: 5, startColumn: 1, endColumn: 3 }, headerRow: 1, dateColumn: 1, dateRows: { from: 2, to: 4 }, dateEncoding: 'iso', currencies: [], categories: [{ id: 'food', label: 'Food', column: 2, storageCurrency: 'USD', monthlyTotal: { row: 5, currency: 'USD' } }, { id: 'taxi', label: 'Taxi', column: 3 }] }] }] };
  const credentials = { get: vi.fn(async () => ({ subject: 'owner', accessToken: 'token' })) };
  const reader: SheetReader = { listSheets: vi.fn(async () => [{ title: 'January', rowCount: 5, columnCount: 3 }]), readCells: vi.fn(async () => [
    { row: 1, column: 2, value: 'Food' }, { row: 1, column: 3, value: 'Taxi' },
    { row: 2, column: 1, value: '2099-01-01' }, { row: 2, column: 2, value: 0 }, { row: 2, column: 3, value: -4 },
    { row: 3, column: 1, value: '2099-01-02' }, { row: 3, column: 2, value: null, formula: '=1/0', error: 'DIV0' },
    { row: 5, column: 2, value: 12 },
  ]) };
  const result = await new GetExpenseOverview('owner', { get: () => config }, credentials, reader).execute('owner', '2099-01');
  expect(result).toEqual({ month: '2099-01', categories: [{ id: 'food', label: 'Food', currency: 'USD' }, { id: 'taxi', label: 'Taxi', currency: 'KZT' }], rows: Array.from({ length: 31 }, (_, i) => ({ date: `2099-01-${String(i + 1).padStart(2, '0')}`, mapped: i < 2, cells: i === 0 ? [{ status: 'recorded', amount: 0 }, { status: 'recorded', amount: -4 }] : i === 1 ? [{ status: 'unavailable' }, { status: 'empty' }] : [{ status: 'unavailable' }, { status: 'unavailable' }] })), totals: [{ status: 'available', amount: 12, currency: 'USD' }, { status: 'unavailable' }] });
  expect(reader.readCells).toHaveBeenCalledOnce();
});

test('rejects unauthorized subjects and malformed months', async () => {
  const credentials = { get: vi.fn(async () => ({ subject: 'owner', accessToken: 'token' })) };
  const reader: SheetReader = { listSheets: vi.fn(), readCells: vi.fn() };
  const query = new GetExpenseOverview('owner', { get: () => ({ years: [] }) }, credentials, reader);
  await expect(query.execute('stranger', '2099-01')).rejects.toMatchObject({ code: 'access_denied' });
  await expect(query.execute('owner', '2099-13')).rejects.toMatchObject({ code: 'invalid_date' });
  await expect(query.execute('owner', '2099-01')).rejects.toMatchObject({ code: 'year_not_configured' });
  expect(credentials.get).not.toHaveBeenCalled();
});

function edgeFixture() {
  const config: MappingConfiguration = { years: [{ year: 2099, spreadsheetId: 'book', baseCurrency: 'KZT', months: [{ month: 1, sheetTitle: 'Jan', range: { startRow: 1, endRow: 3, startColumn: 1, endColumn: 2 }, headerRow: 1, dateColumn: 1, dateRows: { from: 2, to: 3 }, dateEncoding: 'iso', currencies: [], categories: [{ id: 'food', label: 'Food', column: 2, monthlyTotal: { row: 4, currency: 'USD' } }] }] }] };
  const cells = [{ row: 1, column: 2, value: 'Food' }, { row: 2, column: 1, value: '2099-01-01' }, { row: 4, column: 2, value: 7 }];
  const credentials = { get: vi.fn(async () => ({ subject: 'owner', accessToken: 'token' })) };
  const reader = { listSheets: vi.fn<SheetReader['listSheets']>().mockResolvedValue([{ title: 'Jan', rowCount: 20000, columnCount: 2 }]), readCells: vi.fn<SheetReader['readCells']>().mockImplementation(async (_id, _sheet, r) => cells.filter(c => c.row >= r.startRow && c.row <= r.endRow && c.column >= r.startColumn && c.column <= r.endColumn)) };
  return { config, cells, credentials, reader, query: new GetExpenseOverview('owner', { get: () => config }, credentials, reader, 'second') };
}
test('allows both household members and rejects an incorrect credential owner', async () => {
  const f = edgeFixture(); await f.query.execute('owner', '2099-01'); await f.query.execute('second', '2099-01');
  f.credentials.get.mockResolvedValue({ subject: 'other', accessToken: 'token' });
  await expect(f.query.execute('second', '2099-01')).rejects.toMatchObject({ code: 'access_denied' });
});
test('reports an unconfigured month', async () => {
  const f = edgeFixture(); await expect(f.query.execute('owner', '2099-02')).rejects.toMatchObject({ code: 'month_not_configured' });
});
test.each(['header', 'date', 'duplicate', 'outside'])('rejects invalid %s cells', async failure => {
  const f = edgeFixture();
  if (failure === 'header') f.cells[0]!.value = 'Wrong';
  if (failure === 'date') f.cells[1]!.value = '2099-02-01';
  if (failure === 'duplicate') f.cells.push({ ...f.cells[1]! });
  if (failure === 'outside') f.reader.readCells.mockResolvedValue([{ row: 999, column: 1, value: 0 }]);
  await expect(f.query.execute('owner', '2099-01')).rejects.toMatchObject({ code: 'mapping_invalid' });
});
test('uses at most one supplemental bounded rectangle for distant totals', async () => {
  const f = edgeFixture(); f.config.years[0]!.months[0]!.categories[0]!.monthlyTotal!.row = 15000;
  f.cells[2]!.row = 15000;
  const result = await f.query.execute('owner', '2099-01');
  expect(result.totals).toEqual([{ status: 'available', amount: 7, currency: 'USD' }]);
  expect(f.reader.readCells).toHaveBeenCalledTimes(2);
  for (const call of f.reader.readCells.mock.calls) expect((call[2].endRow - call[2].startRow + 1) * (call[2].endColumn - call[2].startColumn + 1)).toBeLessThanOrEqual(20000);
});
test('unavailable total is not fabricated', async () => {
  const f = edgeFixture(); f.cells.pop();
  expect((await f.query.execute('owner', '2099-01')).totals).toEqual([{ status: 'unavailable' }]);
  f.reader.readCells.mockResolvedValue([{ row: 1, column: 2, value: 'Food' }, { row: 4, column: 2, value: 1, error: 'REF' }]);
  expect((await f.query.execute('owner', '2099-01')).totals).toEqual([{ status: 'unavailable' }]);
});
