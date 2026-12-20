import type { ApiFailure, ApiResult } from './expenses.js';
export type OverviewCell = ({ status: 'empty' | 'unavailable' } | { status: 'recorded'; amount: number }) & { comments?: string[] };
export interface OverviewResult { commentsStatus?: 'available' | 'unavailable'; month: string; categories: { id: string; label: string; currency: string }[]; rows: { date: string; mapped: boolean; cells: OverviewCell[] }[]; totals: ({ status: 'unavailable' } | { status: 'available'; amount: number; currency: string })[] }
const record = (v: unknown): Record<string, unknown> | null => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null;
const currency = (v: unknown): v is string => typeof v === 'string' && /^[A-Z]{3}$/.test(v);
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const failures: Partial<Record<ApiFailure, number>> = { unauthenticated: 401, access_denied: 403, invalid_request: 400, invalid_date: 400, year_not_configured: 404, month_not_configured: 404, mapping_invalid: 409, mapping_unavailable: 503, reconnect_required: 503, sheets_unavailable: 503 };
export async function readOverview(month: string, fetcher: typeof fetch = fetch): Promise<ApiResult<OverviewResult>> {
 const unavailable = { state: 'error', code: 'unavailable' } as const;
 const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month); if (!match || Number(match[1]) < 1900) return unavailable;
 try {
  const response = await fetcher(`/api/expense-overview?month=${month}`, { credentials: 'same-origin', cache: 'no-store', redirect: 'error' });
  const text = await response.text(); if (new TextEncoder().encode(text).length > 1048576) return unavailable;
  const raw = record(JSON.parse(text) as unknown);
  if (!response.ok) { const code = record(raw?.error)?.code; return typeof code === 'string' && Object.hasOwn(failures, code) && failures[code as ApiFailure] === response.status ? { state: 'error', code: code as ApiFailure } : unavailable; }
  if (response.status !== 200) return unavailable;
  if (!raw || raw.month !== month || !Array.isArray(raw.categories) || raw.categories.length > 200 || !Array.isArray(raw.rows) || !Array.isArray(raw.totals) || raw.totals.length !== raw.categories.length) return unavailable;
  if (raw.commentsStatus !== undefined && raw.commentsStatus !== 'available' && raw.commentsStatus !== 'unavailable') return unavailable;
  const categories: OverviewResult['categories'] = [];
  for (const item of raw.categories) { const c = record(item); if (!c || typeof c.id !== 'string' || !/^[a-z][a-z0-9-]{0,63}$/.test(c.id) || typeof c.label !== 'string' || !c.label.trim() || c.label.length > 200 || !currency(c.currency) || categories.some(x => x.id === c.id)) return unavailable; categories.push({ id: c.id, label: c.label, currency: c.currency }); }
  const days = new Date(Date.UTC(Number(match[1]), Number(match[2]), 0)).getUTCDate(); if (raw.rows.length !== days) return unavailable;
  const rows: OverviewResult['rows'] = [];
  for (const [i, item] of raw.rows.entries()) { const row = record(item); const date = `${month}-${String(i + 1).padStart(2, '0')}`; if (!row || row.date !== date || typeof row.mapped !== 'boolean' || !Array.isArray(row.cells) || row.cells.length !== categories.length) return unavailable;
   const cells: OverviewCell[] = []; for (const item of row.cells) { const c = record(item); if (!c || (!row.mapped && c.status !== 'unavailable')) return unavailable; const comments = c.comments; if (comments !== undefined && (raw.commentsStatus !== 'available' || !row.mapped || !Array.isArray(comments) || !comments.length || comments.length > 512 || comments.some(v => typeof v !== 'string' || !v.trim() || v.length > 8192))) return unavailable; const extra = comments === undefined ? {} : { comments: comments as string[] }; if (c.status === 'empty' || c.status === 'unavailable') cells.push({ status: c.status, ...extra }); else if (c.status === 'recorded' && finite(c.amount)) cells.push({ status: 'recorded', amount: c.amount, ...extra }); else return unavailable; } rows.push({ date, mapped: row.mapped, cells }); }
  const totals: OverviewResult['totals'] = []; for (const item of raw.totals) { const t = record(item); if (!t) return unavailable; if (t.status === 'unavailable') totals.push({ status: 'unavailable' }); else if (t.status === 'available' && finite(t.amount) && currency(t.currency)) totals.push({ status: 'available', amount: t.amount, currency: t.currency }); else return unavailable; }
  return { state: 'ok', value: { ...(raw.commentsStatus === undefined ? {} : { commentsStatus: raw.commentsStatus }), month, categories, rows, totals } };
 } catch { return unavailable; }
}
