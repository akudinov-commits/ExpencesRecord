import { isAllowedSubject } from './allowed-subject.js';
import type { MappingConfiguration, Rectangle, SheetCell, SheetReader } from './ports/workbook.js';
import type { SheetsCredentials } from './ports/sheets-access.js';
import { SheetsAccessError } from './ports/sheets-access.js';
import { MappingError, storedDate, indexSheetCells } from './expense-context.js';

export interface CategoryRanges { labels: Rectangle; amounts: Rectangle }
type Cell = { row: number; column: number };
type Chf = { total: number | null; core?: number | null; ticketsAndHotels?: number | null };
export interface StatisticsMonth { monthlyChfTotalCell?: Cell; month: number; dailyTotalColumn: number; monthlyTotalCell: { row: number; column: number }; categories?: CategoryRanges }
export interface StatisticsYear { annualCategoriesChfRateCell?: Cell; annualChfTotals?: { total: Cell; core?: Cell; ticketsAndHotels?: Cell }; year: number; annualTotal: { sheetTitle: string; row: number; column: number }; months: StatisticsMonth[]; annualCategories?: CategoryRanges }
export interface StatisticsConfiguration { years: StatisticsYear[] }
export interface StatisticsResult {
  availableYears: number[];
  year: number;
  period: string;
  data: null | { currency: string; total: number | null; chf?: Chf; chfPoints?: { key: string; amount: number | null }[]; points: { key: string; amount: number | null }[] } | { currency: string; categories: { label: string; amount: number | null; chfAmount?: number | null }[] };
}
export interface StatisticsQuery { execute(subject: string, year: number, period: string, view?: 'category'): Promise<StatisticsResult> }

const invalid = (): never => { throw new MappingError('mapping_invalid'); };
const amount = (cell: SheetCell | undefined) => cell && !cell.error && typeof cell.value === 'number' && Number.isFinite(cell.value) ? cell.value : null;

export class GetExpenseStatistics implements StatisticsQuery {
  constructor(
    private readonly owner: string,
    private readonly source: () => { mapping: MappingConfiguration; statistics: StatisticsConfiguration } | null,
    private readonly credentials: SheetsCredentials,
    private readonly reader: SheetReader,
    private readonly secondAllowedSubject?: string,
  ) {}

  async execute(subject: string, year: number, period: string, view?: 'category'): Promise<StatisticsResult> {
    if (!isAllowedSubject(subject, { allowedSubject: this.owner, secondAllowedSubject: this.secondAllowedSubject })) {
      throw new MappingError('access_denied');
    }
    if (!Number.isSafeInteger(year) || year < 1000 || year > 9999 || !/^(0[1-9]|1[0-2]|year)$/.test(period)) {
      throw new MappingError('invalid_date');
    }
    const config = this.source();
    if (!config) {
      throw new MappingError('mapping_unavailable');
    }
    const availableYears = config.statistics.years.map(y => y.year).sort((a, b) => a - b);
    const result: StatisticsResult = { availableYears, year, period, data: null };
    const stats = config.statistics.years.find(y => y.year === year);
    const workbook = config.mapping.years.find(y => y.year === year);
    if (!stats || !workbook) {
      return result;
    }
    const selected = period === 'year' ? undefined : stats.months.find(m => m.month === Number(period));
    if (period !== 'year' && !selected) {
      return result;
    }
    const categorySource = view === 'category' ? (period === 'year' ? stats.annualCategories : selected?.categories) : undefined;
    if (view === 'category' && !categorySource) return result;
    try {
      const credential = await this.credentials.get();
      if (credential.subject !== this.owner) {
        throw new MappingError('access_denied');
      }
      const sheets = await this.reader.listSheets(workbook.spreadsheetId, credential.accessToken);
      if (new Set(sheets.map(s => s.title)).size !== sheets.length) {
        return invalid();
      }
      const read = async (title: string, b: Rectangle) => {
        const sheet = sheets.find(s => s.title === title);
        if (!sheet || b.endRow > sheet.rowCount || b.endColumn > sheet.columnCount) {
          return invalid();
        }
        const cells = await this.reader.readCells(workbook.spreadsheetId, title, b, credential.accessToken);
        return indexSheetCells(cells, b);
      };
      const single = async (title: string, c: { row: number; column: number }) => {
        const sheet = sheets.find(s => s.title === title);
        if (!sheet || c.row > sheet.rowCount || c.column > sheet.columnCount) {
          return null;
        }
        return amount((await read(title, { startRow: c.row, endRow: c.row, startColumn: c.column, endColumn: c.column })).get(`${c.row}:${c.column}`));
      };
      if (view === 'category' && categorySource) {
        const title = period === 'year' ? stats.annualTotal.sheetTitle : workbook.months.find(m => m.month === selected?.month)?.sheetTitle;
        const sheet = sheets.find(s => s.title === title);
        if (!title || !sheet || [categorySource.labels, categorySource.amounts].some(range => range.endRow > sheet.rowCount || range.endColumn > sheet.columnCount)) return result;
        const rateCell = period === 'year' && workbook.baseCurrency !== 'CHF' ? stats.annualCategoriesChfRateCell : undefined;
        const [labels, amounts, rate] = await Promise.all([
          read(title, categorySource.labels), read(title, categorySource.amounts),
          rateCell ? single(title, rateCell) : Promise.resolve(null),
        ]);
        const usableRate = rate !== null && rate > 0 ? rate : null;
        const categories: { label: string; amount: number | null; chfAmount?: number | null }[] = [];
        const keyAt = (range: Rectangle, offset: number) => {
          const row = range.startRow + (range.endRow > range.startRow ? offset : 0);
          const column = range.startColumn + (range.endColumn > range.startColumn ? offset : 0);
          return `${row}:${column}`;
        };
        const length = categorySource.labels.endRow - categorySource.labels.startRow + categorySource.labels.endColumn - categorySource.labels.startColumn + 1;
        for (let offset = 0; offset < length; offset++) {
          const label = labels.get(keyAt(categorySource.labels, offset));
          if (!label || label.error || typeof label.value !== 'string' || !label.value.trim()) continue;
          const value = amount(amounts.get(keyAt(categorySource.amounts, offset)));
          const converted = value === null || usableRate === null ? null : value / usableRate;
          categories.push({
            label: label.value, amount: value,
            ...(usableRate === null ? {} : { chfAmount: converted !== null && Number.isFinite(converted) ? converted : null }),
          });
        }
        result.data = { currency: workbook.baseCurrency, categories };
        return result;
      }
      if (selected) {
        const month = workbook.months.find(m => m.month === selected.month);
        if (!month) {
          return invalid();
        }
        const bounds = {
          startRow: month.dateRows.from,
          endRow: month.dateRows.to,
          startColumn: Math.min(month.dateColumn, selected.dailyTotalColumn),
          endColumn: Math.max(month.dateColumn, selected.dailyTotalColumn),
        };
        const ranges = Math.abs(month.dateColumn - selected.dailyTotalColumn) > 1
          ? [
            { ...bounds, startColumn: month.dateColumn, endColumn: month.dateColumn },
            { ...bounds, startColumn: selected.dailyTotalColumn, endColumn: selected.dailyTotalColumn },
          ]
          : [bounds];
        const [parts, total, chfTotal] = await Promise.all([
          Promise.all(ranges.map(range => read(month.sheetTitle, range))),
          single(month.sheetTitle, selected.monthlyTotalCell),
          selected.monthlyChfTotalCell ? single(month.sheetTitle, selected.monthlyChfTotalCell) : Promise.resolve(null),
        ]);
        const cells = new Map(parts.flatMap(part => [...part]));
        const dates = new Map<string, number | null>();
        for (let row = bounds.startRow; row <= bounds.endRow; row++) {
          const c = cells.get(`${row}:${month.dateColumn}`);
          if (c?.error) {
            return invalid();
          }
          if (!c || c.value === null || c.value === '') {
            continue;
          }
          const key = storedDate(c.value, month.dateEncoding);
          if (!key || key.slice(0, 7) !== `${year}-${period}` || dates.has(key)) {
            return invalid();
          }
          dates.set(key, amount(cells.get(`${row}:${selected.dailyTotalColumn}`)));
        }
        const days = new Date(Date.UTC(year, Number(period), 0)).getUTCDate();
        result.data = {
          currency: workbook.baseCurrency,
          total,
          ...(selected.monthlyChfTotalCell ? { chf: { total: chfTotal } } : {}),
          points: Array.from({ length: days }, (_, i) => {
            const key = `${year}-${period}-${String(i + 1).padStart(2, '0')}`;
            return { key, amount: dates.get(key) ?? null };
          }),
        };
      } else {
        const tasks = Array.from({ length: 12 }, (_, index) => async () => {
          const month = stats.months.find(m => m.month === index + 1);
          const mapped = workbook.months.find(m => m.month === index + 1);
          return month && mapped ? single(mapped.sheetTitle, month.monthlyTotalCell) : null;
        });
        tasks.push(() => single(stats.annualTotal.sheetTitle, stats.annualTotal));
        const chf = stats.annualChfTotals;
        if (chf) {
          tasks.push(() => single(stats.annualTotal.sheetTitle, chf.total));
          tasks.push(() => chf.core ? single(stats.annualTotal.sheetTitle, chf.core) : Promise.resolve(null));
          tasks.push(() => chf.ticketsAndHotels ? single(stats.annualTotal.sheetTitle, chf.ticketsAndHotels) : Promise.resolve(null));
        }
        const chfStart = tasks.length;
        const hasMonthlyChf = stats.months.some(month => month.monthlyChfTotalCell);
        if (hasMonthlyChf) {
          for (let index = 0; index < 12; index++) {
            const month = stats.months.find(m => m.month === index + 1);
            const mapped = workbook.months.find(m => m.month === index + 1);
            tasks.push(() => month?.monthlyChfTotalCell && mapped ? single(mapped.sheetTitle, month.monthlyChfTotalCell) : Promise.resolve(null));
          }
        }
        const values: (number | null)[] = Array(tasks.length).fill(null);
        let cursor = 0;
        await Promise.all(Array.from({ length: 4 }, async () => {
          while (cursor < tasks.length) {
            const index = cursor++;
            values[index] = await tasks[index]!();
          }
        }));
        const [annualTotal, chfTotal, chfCore, chfTicketsAndHotels] = values.slice(12, 16);
        result.data = {
          currency: workbook.baseCurrency,
          total: annualTotal ?? null,
          ...(chf ? { chf: { total: chfTotal ?? null, ...(chf.core ? { core: chfCore ?? null } : {}), ...(chf.ticketsAndHotels ? { ticketsAndHotels: chfTicketsAndHotels ?? null } : {}) } } : {}),
          ...(hasMonthlyChf ? { chfPoints: values.slice(chfStart, chfStart + 12).map((amount, index) => ({ key: `${year}-${String(index + 1).padStart(2, '0')}`, amount })) } : {}),
          points: values.slice(0, 12).map((amount, index) => ({ key: `${year}-${String(index + 1).padStart(2, '0')}`, amount })),
        };
      }
      return result;
    } catch (error) {
      if (error instanceof SheetsAccessError) {
        throw new MappingError(error.code === 'unavailable' ? 'sheets_unavailable' : error.code);
      }
      throw error;
    }
  }
}
