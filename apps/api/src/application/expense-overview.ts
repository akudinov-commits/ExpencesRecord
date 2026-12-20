import { isAllowedSubject } from './allowed-subject.js';
import { indexSheetCells, MappingError, storedDate } from './expense-context.js';
import { SheetsAccessError } from './ports/sheets-access.js';
import type { SheetsCredentials } from './ports/sheets-access.js';
import type { MappingConfigurationSource, Rectangle, SheetCell, SheetReader } from './ports/workbook.js';

export type OverviewCell = ({ status: 'empty' | 'unavailable' } | { status: 'recorded'; amount: number }) & { comments?: string[] };
export type OverviewTotal = { status: 'unavailable' } | { status: 'available'; amount: number; currency: string };
export interface OverviewResult { commentsStatus?: 'available' | 'unavailable'; month: string; categories: { id: string; label: string; currency: string }[]; rows: { date: string; mapped: boolean; cells: OverviewCell[] }[]; totals: OverviewTotal[] }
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
      let commentsStatus: 'available' | 'unavailable' = 'available';
      const comments = new Map<string, string[]>();
      if (dates.size && month.categories.length) {
        if (sheet.sheetId === undefined || !this.reader.readComments) commentsStatus = 'unavailable';
        else try {
          const rectangle = { startRow: Math.min(...dates.values()), endRow: Math.max(...dates.values()), startColumn: Math.min(...month.categories.map(c => c.column)), endColumn: Math.max(...month.categories.map(c => c.column)) };
          const threads = await this.reader.readComments(year.spreadsheetId, month.sheetTitle, sheet.sheetId, rectangle, credential.accessToken);
          let bytes = 0; const encoder = new TextEncoder();
          for (const thread of threads) {
            if (thread.status !== 'OPEN') continue;
            const r = thread.range;
            if (!r || !Number.isSafeInteger(r.sheetId) || !Number.isSafeInteger(r.startRow) || !Number.isSafeInteger(r.endRow) || !Number.isSafeInteger(r.startColumn) || !Number.isSafeInteger(r.endColumn) || r.startRow < 1 || r.startColumn < 1 || r.endRow < r.startRow || r.endColumn < r.startColumn) throw new Error('invalid anchor');
            if (r.sheetId !== sheet.sheetId || r.endRow < rectangle.startRow || r.startRow > rectangle.endRow || r.endColumn < rectangle.startColumn || r.startColumn > rectangle.endColumn) continue;
            if (!thread.head || !Array.isArray(thread.replies)) throw new Error('invalid post');
            const posts = [thread.head, ...thread.replies];
            if (posts.some(p => !p || typeof p.deleted !== 'boolean' || typeof p.content !== 'string')) throw new Error('invalid post');
            const visible = posts.filter(p => !p.deleted && p.content.trim());
            if (visible.some(p => p.content.length > 8192)) throw new Error('invalid comment');
            for (const row of dates.values()) for (const category of month.categories) {
              if (row < thread.range.startRow || row > thread.range.endRow || category.column < thread.range.startColumn || category.column > thread.range.endColumn) continue;
              const key = `${row}:${category.column}`; const list = comments.get(key) ?? [];
              for (const post of visible) { if (!list.length) bytes += encoder.encode(',"comments":[]').length; else bytes++; list.push(post.content); bytes += encoder.encode(JSON.stringify(post.content)).length; if (list.length > 512 || bytes > 262144) throw new Error('comment limit'); }
              if (list.length) comments.set(key, list);
            }
          }
        } catch { comments.clear(); commentsStatus = 'unavailable'; }
      }
      const days = new Date(Date.UTC(Number(match[1]), Number(match[2]), 0)).getUTCDate();
      return { commentsStatus, month: period, categories: month.categories.map(c => ({ id: c.id, label: c.label, currency: c.storageCurrency ?? year.baseCurrency })), rows: Array.from({ length: days }, (_, i) => {
        const date = `${period}-${String(i + 1).padStart(2, '0')}`; const row = dates.get(date);
        return { date, mapped: row !== undefined, cells: month.categories.map(c => row === undefined ? { status: 'unavailable' as const } : { ...observation(cells.get(`${row}:${c.column}`)), ...(comments.has(`${row}:${c.column}`) ? { comments: comments.get(`${row}:${c.column}`)! } : {}) }) };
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
