import { expect, test, vi } from 'vitest';
import { readOverview } from '../../src/api/expense-overview.js';
const payload = { month: '2099-01', categories: [{ id: 'food', label: 'Food', currency: 'KZT' }], rows: Array.from({ length: 31 }, (_, i) => ({ date: `2099-01-${String(i + 1).padStart(2, '0')}`, mapped: true, cells: [{ status: 'recorded', amount: 0 }] })), totals: [{ status: 'available', amount: -2, currency: 'USD' }] };
test('reads and validates a complete month with safe fetch options', async () => { const fetcher = vi.fn(async () => new Response(JSON.stringify(payload))); expect(await readOverview('2099-01', fetcher)).toEqual({ state: 'ok', value: payload }); expect(fetcher).toHaveBeenCalledWith('/api/expense-overview?month=2099-01', { credentials: 'same-origin', cache: 'no-store', redirect: 'error' }); });
test('rejects malformed response alignment', async () => { const fetcher = vi.fn(async () => new Response(JSON.stringify({ ...payload, rows: payload.rows.slice(1) }))); expect(await readOverview('2099-01', fetcher)).toEqual({ state: 'error', code: 'unavailable' }); });
test.each([
 { ...payload, month: '2099-02' },
 { ...payload, categories: [payload.categories[0], payload.categories[0]], totals: [...payload.totals, ...payload.totals] },
 { ...payload, categories: [{ ...payload.categories[0], currency: 'bad' }] },
 { ...payload, rows: [{ ...payload.rows[0], mapped: false }, ...payload.rows.slice(1)] },
 { ...payload, rows: [{ ...payload.rows[0], cells: [] }, ...payload.rows.slice(1)] },
 { ...payload, totals: [] },
 { ...payload, totals: [{ status: 'available', amount: 'bad', currency: 'KZT' }] },
])('rejects invalid month, catalog, row or total data', async value => { expect(await readOverview('2099-01', vi.fn(async () => new Response(JSON.stringify(value))))).toEqual({ state: 'error', code: 'unavailable' }); });
test('preserves recognized API errors', async () => { expect(await readOverview('2099-01', vi.fn(async () => new Response(JSON.stringify({ error: { code: 'access_denied' } }), { status: 403 })))).toEqual({ state: 'error', code: 'access_denied' }); });
test('rejects unexpected success status', async () => { expect(await readOverview('2099-01', vi.fn(async () => new Response(JSON.stringify(payload), { status: 201 })))).toEqual({ state: 'error', code: 'unavailable' }); });

test('validates and preserves available comment text', async () => {
 const value={...payload,commentsStatus:'available',rows:[{...payload.rows[0],cells:[{status:'recorded',amount:0,comments:['Hello']}]},...payload.rows.slice(1)]};
 expect(await readOverview('2099-01',vi.fn(async()=>new Response(JSON.stringify(value))))).toEqual({state:'ok',value});
});

test.each(['unavailable', undefined])('rejects comments without available status %s',async commentsStatus=>{
 const value={...payload,commentsStatus,rows:[{...payload.rows[0],cells:[{status:'empty',comments:['x']}]},...payload.rows.slice(1)]};
 expect(await readOverview('2099-01',vi.fn(async()=>new Response(JSON.stringify(value))))).toEqual({state:'error',code:'unavailable'});
});

test.each([
 {commentsStatus:'bad',mapped:true,comments:['x']},
 {commentsStatus:'available',mapped:false,comments:['x']},
 {commentsStatus:'available',mapped:true,comments:['x'.repeat(8193)]},
 {commentsStatus:'available',mapped:true,comments:Array(513).fill('x')},
])('rejects invalid comment state and bounds',async value=>{
 const body={...payload,commentsStatus:value.commentsStatus,rows:[{...payload.rows[0],mapped:value.mapped,cells:[{status:'unavailable',comments:value.comments}]},...payload.rows.slice(1)]};
 expect(await readOverview('2099-01',vi.fn(async()=>new Response(JSON.stringify(body))))).toEqual({state:'error',code:'unavailable'});
});
