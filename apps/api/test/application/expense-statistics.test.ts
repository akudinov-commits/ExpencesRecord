import { expect, test, vi } from 'vitest';
import { GetExpenseStatistics } from '../../src/application/expense-statistics.js';
import { parseMappingConfiguration } from '../../src/bootstrap/mapping-config.js';
import { parseStatisticsConfiguration } from '../../src/bootstrap/statistics-runtime.js';
import { mappingEnvironment } from '../support/mapping.js';
import type { SheetReader } from '../../src/application/ports/workbook.js';
const mapping = parseMappingConfiguration(mappingEnvironment());
const raw = JSON.stringify({ years: [{ year: 2099, annualTotal: { sheetTitle: 'Totals', cell: 'E17' }, months: [{ month: 1, dailyTotalColumn: 'B', monthlyTotalCell: 'B38' }] }] });
const configuration = parseStatisticsConfiguration(raw, mapping);
function fixture() {
  const cells = [{ row: 2, column: 1, value: (Date.UTC(2099, 0, 1) - Date.UTC(1899, 11, 30)) / 86400000 }, { row: 2, column: 2, value: 0 }, { row: 3, column: 1, value: (Date.UTC(2099, 0, 2) - Date.UTC(1899, 11, 30)) / 86400000 }, { row: 3, column: 2, value: 17, error: 'bad' }, { row: 38, column: 2, value: 23 }, { row: 17, column: 5, value: 99 }];
  const reader = { listSheets: vi.fn<SheetReader['listSheets']>().mockResolvedValue([{ title: 'Synthetic January', rowCount: 65, columnCount: 30 }, { title: 'Totals', rowCount: 30, columnCount: 10 }]), readCells: vi.fn<SheetReader['readCells']>().mockImplementation(async (_id, title, b) => cells.filter(c => (title === 'Totals' ? c.row === 17 : c.row !== 17) && c.row >= b.startRow && c.row <= b.endRow && c.column >= b.startColumn && c.column <= b.endColumn)) };
  const credentials = { get: vi.fn(async () => ({ subject: 'owner', accessToken: 'token' })) };
  return { cells, reader, credentials, query: new GetExpenseStatistics('owner', () => ({ mapping, statistics: configuration }), credentials, reader) };
}
test('monthly values preserve zero and errors as gaps and read only configured bounds', async () => {
  const f = fixture();
  const r = await f.query.execute('owner', 2099, '01');
  if (r.data && !('points' in r.data)) throw new Error('Expected time data');
  expect(r.data?.total).toBe(23);
  expect(r.data?.points.slice(0, 3)).toEqual([{ key: '2099-01-01', amount: 0 }, { key: '2099-01-02', amount: null }, { key: '2099-01-03', amount: null }]);
  expect(f.reader.readCells.mock.calls.map(c => c[2])).toEqual([{ startRow: 2, endRow: 32, startColumn: 1, endColumn: 2 }, { startRow: 38, endRow: 38, startColumn: 2, endColumn: 2 }]);
});
test('annual data reads direct monthly and annual sources and leaves other months unavailable', async () => {
  const f = fixture();
  const r = await f.query.execute('owner', 2099, 'year');
  if (r.data && !('points' in r.data)) throw new Error('Expected time data');
  expect(r.data?.total).toBe(99);
  expect(r.data?.points).toHaveLength(12);
  expect(r.data?.points[0]).toEqual({ key: '2099-01', amount: 23 });
  expect(r.data?.points[1]).toEqual({ key: '2099-02', amount: null });
  expect(f.reader.readCells).toHaveBeenCalledTimes(2);
});
test('owner authorization and unconfigured periods avoid all provider reads', async () => {
  const f = fixture();
  await expect(f.query.execute('other', 2099, '01')).rejects.toMatchObject({ code: 'access_denied' });
  expect((await f.query.execute('owner', 2100, '01')).data).toBeNull();
  expect((await f.query.execute('owner', 2099, '02')).data).toBeNull();
  expect(f.reader.readCells).not.toHaveBeenCalled();
  expect(f.credentials.get).not.toHaveBeenCalled();
});
test('duplicate dates fail closed', async () => {
  const f = fixture();
  f.cells.push({ row: 4, column: 1, value: f.cells[0]!.value });
  await expect(f.query.execute('owner', 2099, '01')).rejects.toMatchObject({ code: 'mapping_invalid' });
});
test.each(['{}', JSON.stringify({ years: [{ year: 2100, annualTotal: { sheetTitle: 'Totals', cell: 'E17' }, months: [] }] }), JSON.stringify({ years: [{ year: 2099, annualTotal: { sheetTitle: 'Totals', cell: 'E17' }, months: [{ month: 1, dailyTotalColumn: 'A', monthlyTotalCell: 'B38' }] }] })])('invalid statistics configuration is rejected: %s', value => {
  expect(() => parseStatisticsConfiguration(value, mapping)).toThrow();
});
test('an errored date cell fails closed even if its value is blank', async () => {
  const f = fixture();
  f.cells.push({ row: 5, column: 1, value: null as unknown as number, error: 'bad' });
  await expect(f.query.execute('owner', 2099, '01')).rejects.toMatchObject({ code: 'mapping_invalid' });
});
test('different configured workbook years select their own workbook and currency', async () => {
  const f = fixture();
  const second = { ...mapping.years[0]!, year: 2100, spreadsheetId: 'second-synthetic-id', baseCurrency: 'USD' };
  const secondStats = { ...configuration.years[0]!, year: 2100 };
  const query = new GetExpenseStatistics('owner', () => ({ mapping: { years: [...mapping.years, second] }, statistics: { years: [...configuration.years, secondStats] } }), f.credentials, f.reader);
  const r = await query.execute('owner', 2100, 'year');
  expect(r.availableYears).toEqual([2099, 2100]);
  expect(r.data?.currency).toBe('USD');
  expect(f.reader.readCells.mock.calls.every(call => call[0] === 'second-synthetic-id')).toBe(true);
});
test('annual source reads use at most four concurrent calls', async () => {
  const f = fixture();
  let active = 0;
  let max = 0;
  f.reader.readCells.mockImplementation(async () => {
    active++;
    max = Math.max(max, active);
    await new Promise(resolve => setTimeout(resolve, 5));
    active--;
    return [];
  });
  const template = mapping.years[0]!.months[0]!;
  const months = Array.from({ length: 12 }, (_, i) => ({ ...template, month: i + 1 }));
  const statistics = months.map(m => ({ month: m.month, dailyTotalColumn: 2, monthlyTotalCell: { row: 38, column: 2 } }));
  const query = new GetExpenseStatistics('owner', () => ({ mapping: { years: [{ ...mapping.years[0]!, months }] }, statistics: { years: [{ ...configuration.years[0]!, months: statistics }] } }), f.credentials, f.reader);
  await query.execute('owner', 2099, 'year');
  expect(f.reader.readCells).toHaveBeenCalledTimes(13);
  expect(max).toBe(4);
});
test('application rejects invalid period independently of transport', async () => {
  const f = fixture();
  await expect(f.query.execute('owner', 2099, '13')).rejects.toMatchObject({ code: 'invalid_date' });
  await expect(f.query.execute('owner', 99, 'year')).rejects.toMatchObject({ code: 'invalid_date' });
  expect(f.credentials.get).not.toHaveBeenCalled();
});
test('nonadjacent date and daily columns are read separately', async () => {
  const f = fixture();
  const stats = { years: [{ ...configuration.years[0]!, months: [{ ...configuration.years[0]!.months[0]!, dailyTotalColumn: 5 }] }] };
  const query = new GetExpenseStatistics('owner', () => ({ mapping, statistics: stats }), f.credentials, f.reader);
  await query.execute('owner', 2099, '01');
  expect(f.reader.readCells.mock.calls.map(c => c[2])).toEqual([{ startRow: 2, endRow: 32, startColumn: 1, endColumn: 1 }, { startRow: 2, endRow: 32, startColumn: 5, endColumn: 5 }, { startRow: 38, endRow: 38, startColumn: 2, endColumn: 2 }]);
});
test('missing annual sheet leaves the annual total unavailable while monthly values remain', async () => {
  const f = fixture();
  f.reader.listSheets.mockResolvedValue([{ title: 'Synthetic January', rowCount: 65, columnCount: 30 }]);
  const result = await f.query.execute('owner', 2099, 'year');
  if (result.data && !('points' in result.data)) throw new Error('Expected time data');
  expect(result.data?.total).toBeNull();
  expect(result.data?.points[0]?.amount).toBe(23);
  expect(f.reader.readCells).toHaveBeenCalledTimes(1);
});
test('missing configured month sheet leaves its bar unavailable while the annual total remains', async () => {
  const f = fixture();
  f.reader.listSheets.mockResolvedValue([{ title: 'Totals', rowCount: 30, columnCount: 10 }]);
  const result = await f.query.execute('owner', 2099, 'year');
  if (result.data && !('points' in result.data)) throw new Error('Expected time data');
  expect(result.data?.total).toBe(99);
  expect(result.data?.points[0]?.amount).toBeNull();
  expect(f.reader.readCells).toHaveBeenCalledTimes(1);
});
test('an out-of-bounds annual total remains unavailable while monthly values remain', async () => {
  const f = fixture();
  f.reader.listSheets.mockResolvedValue([{ title: 'Synthetic January', rowCount: 65, columnCount: 30 }, { title: 'Totals', rowCount: 10, columnCount: 10 }]);
  const result = await f.query.execute('owner', 2099, 'year');
  if (result.data && !('points' in result.data)) throw new Error('Expected time data');
  expect(result.data?.total).toBeNull();
  expect(result.data?.points[0]?.amount).toBe(23);
});
test('configuration accepts a distant daily total column for narrow reads', () => {
  const input = JSON.stringify({ years: [{ year: 2099, annualTotal: { sheetTitle: 'Totals', cell: 'E17' }, months: [{ month: 1, dailyTotalColumn: 'ZZ', monthlyTotalCell: 'B38' }] }] });
  expect(parseStatisticsConfiguration(input, mapping).years[0]?.months[0]?.dailyTotalColumn).toBe(702);
});
test('category configuration accepts bounded equal length column ranges and rejects unequal ranges', () => {
  const input = {years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},annualCategories:{labels:'A21:A23',amounts:'O21:O23'},months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',categories:{labels:'I39:I41',amounts:'J39:J41'}}]}]};
  expect(parseStatisticsConfiguration(JSON.stringify(input),mapping).years[0]).toHaveProperty('annualCategories');
  input.years[0]!.annualCategories.amounts='O21:O24';
  expect(()=>parseStatisticsConfiguration(JSON.stringify(input),mapping)).toThrow();
});
test('category configuration accepts paired horizontal ranges', () => {
  const input = {years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',categories:{labels:'D1:F1',amounts:'D34:F34'}}]}]};
  expect(parseStatisticsConfiguration(JSON.stringify(input),mapping).years[0]?.months[0]).toHaveProperty('categories');
});
test('horizontal category sources pair offsets and use only configured ranges', async () => {
  const f = fixture();
  const input = {years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',categories:{labels:'D1:F1',amounts:'D34:F34'}}]}]};
  const stats = parseStatisticsConfiguration(JSON.stringify(input), mapping);
  f.reader.readCells.mockImplementation(async (_id, _title, bounds) => [
    {row:1,column:4,value:'One'}, {row:1,column:5,value:'Two'}, {row:34,column:4,value:0}, {row:34,column:5,value:-3},
  ].filter(cell => cell.row >= bounds.startRow && cell.row <= bounds.endRow && cell.column >= bounds.startColumn && cell.column <= bounds.endColumn));
  const query = new GetExpenseStatistics('owner', () => ({mapping, statistics:stats}), f.credentials, f.reader);
  expect((await query.execute('owner', 2099, '01', 'category')).data).toEqual({currency:'KZT',categories:[{label:'One',amount:0},{label:'Two',amount:-3}]});
  expect(f.reader.readCells.mock.calls.map(call => call[2])).toEqual([{startRow:1,endRow:1,startColumn:4,endColumn:6},{startRow:34,endRow:34,startColumn:4,endColumn:6}]);
});
test('missing category mapping returns no data without provider reads', async () => {
  const f = fixture();
  expect((await f.query.execute('owner', 2099, '01', 'category')).data).toBeNull();
  expect(f.credentials.get).not.toHaveBeenCalled();
});

test('CHF bindings read selected month and annual values including zero and missing', async () => {
  const f = fixture();
  const input = {years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},annualChfTotals:{total:'K17',core:'K16',ticketsAndHotels:'L16'},months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',monthlyChfTotalCell:'E37'}]}]};
  const stats = parseStatisticsConfiguration(JSON.stringify(input), mapping);
  f.reader.listSheets.mockResolvedValue([{title:'Synthetic January',rowCount:65,columnCount:30},{title:'Totals',rowCount:30,columnCount:30}]);
  f.reader.readCells.mockImplementation(async (_id,title,b) => (title === 'Totals' ? [{row:17,column:11,value:42},{row:16,column:11,value:0}] : [{row:37,column:5,value:0}]).filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn));
  const query = new GetExpenseStatistics('owner',()=>({mapping,statistics:stats}),f.credentials,f.reader);
  expect((await query.execute('owner',2099,'01')).data).toMatchObject({chf:{total:0}});
  expect((await query.execute('owner',2099,'year')).data).toMatchObject({chf:{total:42,core:0,ticketsAndHotels:null}, chfPoints: [{ key: '2099-01', amount: 0 }, ...Array.from({length: 11}, (_, i) => ({ key: `2099-${String(i + 2).padStart(2, '0')}`, amount: null }))]});
});

test('annual category CHF rate maps finite signed values without affecting monthly reads', async () => {
  const f = fixture();
  const input = {years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},annualCategories:{labels:'A21:A24',amounts:'B21:B24'},annualCategoriesChfRateCell:'J2',months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',categories:{labels:'A21:A24',amounts:'B21:B24'}}]}]};
  const stats = parseStatisticsConfiguration(JSON.stringify(input),mapping);
  let rate: unknown = 2;
  f.reader.readCells.mockImplementation(async (_id,_title,b) => [{row:21,column:1,value:'Positive'},{row:22,column:1,value:'Zero'},{row:23,column:1,value:'Negative'},{row:24,column:1,value:'Missing'},{row:21,column:2,value:8},{row:22,column:2,value:0},{row:23,column:2,value:-4},{row:2,column:10,value:rate}].filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn) as never);
  const query = new GetExpenseStatistics('owner',()=>({mapping,statistics:stats}),f.credentials,f.reader);
  expect((await query.execute('owner',2099,'year','category')).data).toEqual({currency:'KZT',categories:[{label:'Positive',amount:8,chfAmount:4},{label:'Zero',amount:0,chfAmount:0},{label:'Negative',amount:-4,chfAmount:-2},{label:'Missing',amount:null,chfAmount:null}]});
  for (const invalid of [0,-1,'bad',null,Infinity]) { rate=invalid; expect((await query.execute('owner',2099,'year','category')).data).toEqual({currency:'KZT',categories:[{label:'Positive',amount:8},{label:'Zero',amount:0},{label:'Negative',amount:-4},{label:'Missing',amount:null}]}); }
  rate = Number.MIN_VALUE;
  const overflow = await query.execute('owner',2099,'year','category');
  expect(overflow.data).toMatchObject({ categories: [{ chfAmount: null }, { chfAmount: 0 }, { chfAmount: null }, { chfAmount: null }] });
  f.reader.readCells.mockClear();
  await query.execute('owner',2099,'01','category');
  expect(f.reader.readCells.mock.calls.every(call => call[2].startColumn !== 10)).toBe(true);
  f.reader.readCells.mockClear();
  await query.execute('owner',2099,'year');
  expect(f.reader.readCells.mock.calls.every(call => call[2].startColumn !== 10)).toBe(true);
});

test('annual CHF-base categories do not read a redundant CHF rate', async () => {
  const f = fixture();
  const stats = parseStatisticsConfiguration(JSON.stringify({ years: [{ year: 2099,
    annualTotal: { sheetTitle: 'Totals', cell: 'E17' }, annualCategories: { labels: 'A21:A21', amounts: 'B21:B21' },
    annualCategoriesChfRateCell: 'J2', months: [],
  }] }), mapping);
  const chfMapping = { years: [{ ...mapping.years[0]!, baseCurrency: 'CHF' }] };
  const query = new GetExpenseStatistics('owner', () => ({ mapping: chfMapping, statistics: stats }), f.credentials, f.reader);
  await query.execute('owner', 2099, 'year', 'category');
  expect(f.reader.readCells.mock.calls.every(call => call[2].startColumn !== 10)).toBe(true);
});

test('monthly CHF points do not depend on an annual CHF binding and reads remain bounded', async () => {
  const f = fixture();
  const template = mapping.years[0]!.months[0]!;
  const months = Array.from({ length: 12 }, (_, i) => ({ ...template, month: i + 1 }));
  const statistics = months.map(m => ({ month: m.month, dailyTotalColumn: 2, monthlyTotalCell: { row: 38, column: 2 }, monthlyChfTotalCell: { row: 37, column: 5 } }));
  let active = 0; let max = 0;
  f.reader.readCells.mockImplementation(async (_id, title, bounds) => {
    active++; max = Math.max(max, active); await new Promise(resolve => setTimeout(resolve, 1)); active--;
    return title !== 'Totals' && bounds.startRow === 37 ? [{ row: 37, column: 5, value: -2 }] : [];
  });
  const query = new GetExpenseStatistics('owner', () => ({ mapping: { years: [{ ...mapping.years[0]!, months }] }, statistics: { years: [{ ...configuration.years[0]!, months: statistics }] } }), f.credentials, f.reader);
  const result = await query.execute('owner', 2099, 'year');
  expect(result.data).toMatchObject({ chfPoints: Array.from({ length: 12 }, (_, i) => ({ key: `2099-${String(i + 1).padStart(2, '0')}`, amount: -2 })) });
  expect(f.reader.readCells).toHaveBeenCalledTimes(25); expect(max).toBe(4);
});
