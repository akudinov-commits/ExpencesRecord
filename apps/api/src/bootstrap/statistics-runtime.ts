import { OAuth2Client } from 'google-auth-library';
import { GetExpenseStatistics } from '../application/expense-statistics.js';
import type { StatisticsConfiguration } from '../application/expense-statistics.js';
import type { MappingConfiguration } from '../application/ports/workbook.js';
import { SheetsAccessError } from '../application/ports/sheets-access.js';
import { GoogleSheetsCredentials } from '../infrastructure/sheets-access.js';
import { GoogleSheetReader } from '../infrastructure/sheet-reader.js';
import { systemClock } from '../infrastructure/auth-crypto.js';
import { MappingConfigurationError, parseMappingConfiguration } from './mapping-config.js';
import type { MappingDependencies } from './mapping-runtime.js';
import type { AuthRuntimeConfiguration } from './auth-config.js';

class StatisticsConfigurationError extends Error {}

function record(v: unknown, keys: string[], optional: string[] = []): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).some(k => !keys.includes(k) && !optional.includes(k)) || keys.some(k => !Object.hasOwn(v, k))) {
    throw new StatisticsConfigurationError();
  }
  return v as Record<string, unknown>;
}
function column(v: unknown): number {
  if (typeof v !== 'string' || !/^[A-Z]{1,3}$/.test(v)) {
    throw new StatisticsConfigurationError();
  }
  return [...v].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
}
function cell(v: unknown) {
  if (typeof v !== 'string') {
    throw new StatisticsConfigurationError();
  }
  const m = /^([A-Z]{1,3})([1-9]\d{0,6})$/.exec(v);
  if (!m) {
    throw new StatisticsConfigurationError();
  }
  return { column: column(m[1]), row: Number(m[2]) };
}
function categoryRanges(value: unknown) {
  const pair = record(value, ['labels', 'amounts']);
  const range = (value: unknown) => {
    if (typeof value !== 'string') throw new StatisticsConfigurationError();
    const parts = value.split(':');
    if (parts.length !== 2) throw new StatisticsConfigurationError();
    const start = cell(parts[0]);
    const end = cell(parts[1]);
    if ((start.column !== end.column && start.row !== end.row) || end.row < start.row || end.column < start.column || end.row - start.row + end.column - start.column >= 200) throw new StatisticsConfigurationError();
    return { startRow: start.row, endRow: end.row, startColumn: start.column, endColumn: end.column };
  };
  const labels = range(pair.labels);
  const amounts = range(pair.amounts);
  if (labels.endRow - labels.startRow + labels.endColumn - labels.startColumn !== amounts.endRow - amounts.startRow + amounts.endColumn - amounts.startColumn) throw new StatisticsConfigurationError();
  return { labels, amounts };
}
export function parseStatisticsConfiguration(raw: string | undefined, mapping: MappingConfiguration): StatisticsConfiguration {
  if (!raw || raw.length > 200000) {
    throw new StatisticsConfigurationError();
  }
  const root = record(JSON.parse(raw), ['years']);
  if (!Array.isArray(root.years) || !root.years.length || root.years.length > 100) {
    throw new StatisticsConfigurationError();
  }
  const years = root.years.map((value: unknown) => {
    const y = record(value, ['year', 'annualTotal', 'months'], ['annualCategories', 'annualChfTotals', 'annualCategoriesChfRateCell']);
    const mapped = mapping.years.find(x => x.year === y.year);
    if (!mapped) {
      throw new StatisticsConfigurationError();
    }
    const annual = record(y.annualTotal, ['sheetTitle', 'cell']);
    if (typeof annual.sheetTitle !== 'string' || !annual.sheetTitle.trim() || annual.sheetTitle.trim() !== annual.sheetTitle || annual.sheetTitle.length > 100 || [...annual.sheetTitle].some(c => c.charCodeAt(0) < 32)) {
      throw new StatisticsConfigurationError();
    }
    if (!Array.isArray(y.months) || y.months.length > 12) {
      throw new StatisticsConfigurationError();
    }
    const months = y.months.map((value: unknown) => {
      const m = record(value, ['month', 'dailyTotalColumn', 'monthlyTotalCell'], ['categories', 'monthlyChfTotalCell']);
      const month = mapped.months.find(x => x.month === m.month);
      if (!month) {
        throw new StatisticsConfigurationError();
      }
      const dailyTotalColumn = column(m.dailyTotalColumn);
      if (dailyTotalColumn === month.dateColumn || month.dateRows.to - month.dateRows.from >= 31) {
        throw new StatisticsConfigurationError();
      }
      return { month: month.month, dailyTotalColumn, monthlyTotalCell: cell(m.monthlyTotalCell), ...(m.monthlyChfTotalCell === undefined ? {} : { monthlyChfTotalCell: cell(m.monthlyChfTotalCell) }), ...(m.categories === undefined ? {} : { categories: categoryRanges(m.categories) }) };
    });
    if (new Set(months.map(m => m.month)).size !== months.length) {
      throw new StatisticsConfigurationError();
    }
    const chf = y.annualChfTotals === undefined ? undefined : record(y.annualChfTotals, ['total'], ['core', 'ticketsAndHotels']);
    return {
      ...(y.annualCategoriesChfRateCell === undefined ? {} : { annualCategoriesChfRateCell: cell(y.annualCategoriesChfRateCell) }), ...(chf === undefined ? {} : { annualChfTotals: { total: cell(chf.total), ...(chf.core === undefined ? {} : { core: cell(chf.core) }), ...(chf.ticketsAndHotels === undefined ? {} : { ticketsAndHotels: cell(chf.ticketsAndHotels) }) } }), year: mapped.year, annualTotal: { sheetTitle: annual.sheetTitle, ...cell(annual.cell) }, months, ...(y.annualCategories === undefined ? {} : { annualCategories: categoryRanges(y.annualCategories) }) };
  });
  if (new Set(years.map(y => y.year)).size !== years.length) {
    throw new StatisticsConfigurationError();
  }
  return { years };
}
export function createStatisticsQuery(environment: NodeJS.ProcessEnv, auth: Pick<AuthRuntimeConfiguration, 'allowedSubject' | 'secondAllowedSubject' | 'clientId' | 'clientSecret'>, dependencies: MappingDependencies = {}) {
  let loaded = false;
  let config: { mapping: MappingConfiguration; statistics: StatisticsConfiguration } | null = null;
  const raw = environment.EXPENSE_STATISTICS_JSON;
  const mappingRaw = environment.EXPENSE_WORKBOOKS_JSON;
  const refreshToken = environment.GOOGLE_SHEETS_REFRESH_TOKEN?.trim();
  const source = () => {
    if (!loaded) {
      try {
        const mapping = parseMappingConfiguration({ EXPENSE_WORKBOOKS_JSON: mappingRaw });
        config = { mapping, statistics: parseStatisticsConfiguration(raw, mapping) };
      } catch (error) {
        if (!(error instanceof StatisticsConfigurationError || error instanceof MappingConfigurationError || error instanceof SyntaxError)) {
          throw error;
        }
        config = null;
      }
      loaded = true;
    }
    return config;
  };
  let adapter: GoogleSheetsCredentials | undefined;
  const credentials = dependencies.credentials ?? {
    get: async () => {
      if (!refreshToken) {
        throw new SheetsAccessError('reconnect_required');
      }
      adapter ??= new GoogleSheetsCredentials(
        new OAuth2Client({ clientId: auth.clientId, clientSecret: auth.clientSecret, transporterOptions: { timeout: 10000, retry: false } }),
        { clientId: auth.clientId, refreshToken },
        systemClock,
      );
      return adapter.get();
    },
  };
  return new GetExpenseStatistics(auth.allowedSubject, source, credentials, dependencies.reader ?? new GoogleSheetReader(), auth.secondAllowedSubject);
}
