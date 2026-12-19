import { isAllowedSubject } from './allowed-subject.js';
import { indexSheetCells, MappingError, storedDate } from './expense-context.js';
import { SheetsAccessError } from './ports/sheets-access.js';
import type { SheetsCredentials } from './ports/sheets-access.js';
import type { MappingConfigurationSource, Rectangle, SheetCell, SheetReader } from './ports/workbook.js';

export type OverviewCell = { status: 'empty' | 'unavailable' } | { status: 'recorded'; amount: number };
export type OverviewTotal = { status: 'unavailable' } | { status: 'available'; amount: number; currency: string };
export interface OverviewResult { month: string; categories: { id: string; label: string; currency: string }[]; rows: { date: string; mapped: boolean; cells: OverviewCell[] }[]; totals: OverviewTotal[] }
export interface ExpenseOverviewQuery { execute(subject: string, month: string): Promise<OverviewResult> }
const invalid = (): never => { throw new MappingError('mapping_invalid'); };
const area = (r: Rectangle) => (r.endRow - r.startRow + 1) * (r.endColumn - r.startColumn + 1);
const observation = (cell: SheetCell | undefined): OverviewCell => {
  if (!cell || (!cell.error && !cell.formula && (cell.value === null || cell.value === ''))) return { status: 'empty' };
  if (!cell.error && typeof cell.value === 'number' && Number.isFinite(cell.value)) return { status: 'recorded', amount: cell.value };
  return { status: 'unavailable' };
};
export class GetExpenseOverview implements ExpenseOverviewQuery {
  constructor(private readonly owner: string, private readonly configuration: MappingConfigurationSource, private readonly credentials: SheetsCredentials, private readonly reader: SheetReader, private readonly secondAllowedSubject?: string) {}
  async execute(subject: string, period: string): Promise<OverviewResult> {
    if (!isAllowedSubject(subject, { allowedSubject: this.owner, secondAllowedSubject: this.secondAllowedSubject })) throw new MappingError('access_denied');
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period);
    if (!match || Number(match[1]) < 1900) throw new MappingError('invalid_date');
    const config = this.configuration.get(); if (!config) throw new MappingError('mapping_unavailable');
    const years = config.years.filter(y => y.year === Number(match[1]));
    if (!years.length) throw new MappingError('year_not_configured'); if (years.length !== 1) return invalid();
    const year = years[0]!; const months = year.months.filter(m => m.month === Number(match[2]));
    if (!months.length) throw new MappingError('month_not_configured'); if (months.length !== 1) return invalid();
    const month = months[0]!; const range = month.range;
    const ints = [range.startRow, range.endRow, range.startColumn, range.endColumn, month.headerRow, month.dateColumn, month.dateRows.from, month.dateRows.to];
    if (ints.some(x => !Number.isSafeInteger(x) || x < 1) || range.startRow > range.endRow || range.startColumn > range.endColumn || area(range) > 20000 || month.headerRow < range.startRow || month.headerRow > range.endRow || month.dateRows.from < range.startRow || month.dateRows.to > range.endRow || month.dateRows.from > month.dateRows.to || month.dateColumn < range.startColumn || month.dateColumn > range.endColumn || month.categories.length > 200) return invalid();
    if (new Set(month.categories.map(c => c.id)).size !== month.categories.length || new Set(month.categories.map(c => c.column)).size !== month.categories.length || new Set(month.categories.map(c => c.label)).size !== month.categories.length || month.categories.some(c => !Number.isSafeInteger(c.column) || c.column < range.startColumn || c.column > range.endColumn)) return invalid();
    try {
      const credential = await this.credentials.get(); if (credential.subject !== this.owner) throw new MappingError('access_denied');
      const metadata = await this.reader.listSheets(year.spreadsheetId, credential.accessToken);
      if (new Set(metadata.map(s => s.title)).size !== metadata.length) return invalid();
      const sheet = metadata.find(s => s.title === month.sheetTitle);
      if (!sheet || range.endRow > sheet.rowCount || range.endColumn > sheet.columnCount) return invalid();
      const validTotals = month.categories.filter(c => c.monthlyTotal && Number.isSafeInteger(c.monthlyTotal.row) && c.monthlyTotal.row >= 1 && c.monthlyTotal.row <= sheet.rowCount && /^[A-Z]{3}$/.test(c.monthlyTotal.currency));
      let bounds = { ...range };
      if (validTotals.length) {
        const expanded = { ...range, startRow: Math.min(range.startRow, ...validTotals.map(c => c.monthlyTotal!.row)), endRow: Math.max(range.endRow, ...validTotals.map(c => c.monthlyTotal!.row)) };
        if (area(expanded) <= 20000) bounds = expanded;
      }
      const raw = await this.reader.readCells(year.spreadsheetId, month.sheetTitle, bounds, credential.accessToken);
      const cells = indexSheetCells(raw, bounds);
      for (const c of month.categories) {
        const cell = cells.get(`${month.headerRow}:${c.column}`);
        const matches = raw.filter(v => v.row === month.headerRow && typeof v.value === 'string' && v.value.trim() === c.label);
        if (cell?.error || matches.length !== 1 || matches[0]?.column !== c.column) return invalid();
      }
      const dates = new Map<string, number>();
      for (let row = month.dateRows.from; row <= month.dateRows.to; row++) {
        const cell = cells.get(`${row}:${month.dateColumn}`); if (cell?.error) return invalid();
        if (!cell || cell.value === null || cell.value === '') continue;
        const date = storedDate(cell.value, month.dateEncoding); if (!date || date.slice(0, 7) !== period || dates.has(date)) return invalid(); dates.set(date, row);
      }
      const outside = validTotals.filter(c => c.monthlyTotal!.row < bounds.startRow || c.monthlyTotal!.row > bounds.endRow);
      let extra = new Map<string, SheetCell>();
      if (outside.length) {
        const rectangle = { startRow: Math.min(...outside.map(c => c.monthlyTotal!.row)), endRow: Math.max(...outside.map(c => c.monthlyTotal!.row)), startColumn: Math.min(...outside.map(c => c.column)), endColumn: Math.max(...outside.map(c => c.column)) };
        if (area(rectangle) <= 20000) {
          try { extra = indexSheetCells(await this.reader.readCells(year.spreadsheetId, month.sheetTitle, rectangle, credential.accessToken), rectangle); }
          catch (error) { if (!(error instanceof SheetsAccessError) || error.code !== 'unavailable') throw error; }
        }
      }
      const days = new Date(Date.UTC(Number(match[1]), Number(match[2]), 0)).getUTCDate();
      return { month: period, categories: month.categories.map(c => ({ id: c.id, label: c.label, currency: c.storageCurrency ?? year.baseCurrency })), rows: Array.from({ length: days }, (_, i) => {
        const date = `${period}-${String(i + 1).padStart(2, '0')}`; const row = dates.get(date);
        return { date, mapped: row !== undefined, cells: month.categories.map(c => row === undefined ? { status: 'unavailable' as const } : observation(cells.get(`${row}:${c.column}`))) };
      }), totals: month.categories.map(c => {
        const t = c.monthlyTotal; if (!t || !validTotals.includes(c)) return { status: 'unavailable' as const };
        const key = `${t.row}:${c.column}`; const cell = cells.get(key) ?? extra.get(key);
        return cell && !cell.error && typeof cell.value === 'number' && Number.isFinite(cell.value) ? { status: 'available' as const, amount: cell.value, currency: t.currency } : { status: 'unavailable' as const };
      }) };
    } catch (error) {
      if (error instanceof SheetsAccessError) throw new MappingError(error.code === 'unavailable' ? 'sheets_unavailable' : error.code);
      throw error;
    }
  }
}
