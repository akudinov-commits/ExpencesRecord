export interface StatisticsPoint {
  key: string;
  amount: number | null;
}
export interface StatisticsResponse {
  availableYears: number[];
  year: number;
  period: string;
  data: null | { currency: string; total: number | null; chf?: { total: number | null; core?: number | null; ticketsAndHotels?: number | null }; chfPoints?: StatisticsPoint[]; points: StatisticsPoint[] } | { currency: string; categories: { label: string; amount: number | null; chfAmount?: number | null }[] };
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}
function amount(value: unknown): value is number | null {
  return value === null || typeof value === 'number' && Number.isFinite(value);
}

export async function readStatistics(year: number, period: string, view: 'time' | 'category' = 'time'): Promise<StatisticsResponse | null> {
  try {
    const response = await fetch(`/api/expense-statistics?year=${year}&period=${period}${view === 'category' ? '&view=category' : ''}`, {
      credentials: 'same-origin', cache: 'no-store', redirect: 'error',
    });
    if (!response.ok) return null;
    const text = await response.text();
    if (text.length > 262144) return null;
    const raw = record(JSON.parse(text) as unknown);
    if (!raw || raw.year !== year || raw.period !== period || !Array.isArray(raw.availableYears)
      || !raw.availableYears.every(value => Number.isInteger(value) && value >= 1000 && value <= 9999)) return null;
    const availableYears = raw.availableYears as number[];
    if (raw.data === null) return { availableYears, year, period, data: null };

    const data = record(raw.data);
    if (view === 'category') {
      if (!data || typeof data.currency !== 'string' || !/^[A-Z]{3}$/.test(data.currency) || !Array.isArray(data.categories) || data.categories.length > 200) return null;
      const categories: { label: string; amount: number | null; chfAmount?: number | null }[] = [];
      for (const value of data.categories) {
        const category = record(value);
        if (!category || typeof category.label !== 'string' || !category.label.trim() || !amount(category.amount)) return null;
        categories.push({ label: category.label, amount: category.amount, ...(period === 'year' && category.chfAmount !== undefined && amount(category.chfAmount) ? { chfAmount: category.chfAmount } : {}) });
      }
      return { availableYears, year, period, data: { currency: data.currency, categories } };
    }
    if (!data || typeof data.currency !== 'string' || !/^[A-Z]{3}$/.test(data.currency)
      || !amount(data.total) || !Array.isArray(data.points) || data.points.length > 31) return null;
    let chf: { total: number | null; core?: number | null; ticketsAndHotels?: number | null } | undefined;
    if (data.chf !== undefined) {
      const rawChf = record(data.chf);
      if (rawChf && amount(rawChf.total) && (rawChf.core === undefined || amount(rawChf.core)) && (rawChf.ticketsAndHotels === undefined || amount(rawChf.ticketsAndHotels))) {
        chf = { total: rawChf.total, ...(rawChf.core === undefined ? {} : { core: rawChf.core }), ...(rawChf.ticketsAndHotels === undefined ? {} : { ticketsAndHotels: rawChf.ticketsAndHotels }) };
      }
    }
    const prefix = period === 'year' ? `${year}-` : `${year}-${period}-`;
    const limit = period === 'year' ? 12 : new Date(year, Number(period), 0).getDate();
    const points: StatisticsPoint[] = [];
    for (const value of data.points) {
      const point = record(value);
      const position = points.length + 1;
      const expectedKey = prefix + String(position).padStart(2, '0');
      if (!point || point.key !== expectedKey || position > limit || !amount(point.amount)) return null;
      points.push({ key: expectedKey, amount: point.amount });
    }
    let chfPoints: StatisticsPoint[] | undefined;
    if (period === 'year' && Array.isArray(data.chfPoints) && data.chfPoints.length === points.length) {
      const parsed: StatisticsPoint[] = [];
      for (const [index, value] of data.chfPoints.entries()) {
        const point = record(value);
        if (!point || point.key !== points[index]?.key || !amount(point.amount)) break;
        parsed.push({ key: points[index]!.key, amount: point.amount });
      }
      if (parsed.length === points.length) chfPoints = parsed;
    }
    return { availableYears, year, period, data: { currency: data.currency, total: data.total, points, ...(chf ? { chf } : {}), ...(chfPoints ? { chfPoints } : {}) } };
  } catch {
    return null;
  }
}
