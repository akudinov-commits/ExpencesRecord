import { expect, test, vi } from 'vitest';
import { createApp } from '../../src/bootstrap/create-app.js';
import { authFixture } from '../support/auth.js';
import type { StatisticsQuery } from '../../src/application/expense-statistics.js';
const browser = { host: 'localhost:5173', cookie: 'expences_session_dev=synthetic-session' };
function fixture() {
  const auth = authFixture();
  const query = { execute: vi.fn<StatisticsQuery['execute']>().mockResolvedValue({ availableYears: [2099], year: 2099, period: '01', data: { currency: 'KZT', total: 0, points: [{ key: '2099-01-01', amount: null }] } }) };
  const app = createApp({ logger: false }, { service: auth.service, appOrigin: 'http://localhost:5173', secureCookies: false }, undefined, undefined, undefined, query);
  return { app, query, ...auth };
}
test('authenticated route delegates and returns the DTO with privacy headers', async () => {
  const f = fixture();
  try {
    const r = await f.app.inject({ url: '/api/expense-statistics?year=2099&period=01', headers: browser });
    expect(r.statusCode).toBe(200);
    expect(r.json().data.total).toBe(0);
    expect(f.query.execute).toHaveBeenCalledWith(f.session.subject, 2099, '01');
    expect(r.headers['cache-control']).toBe('no-store');
    expect(r.headers['referrer-policy']).toBe('no-referrer');
  } finally {
    await f.app.close();
  }
});
test.each(['/api/expense-statistics?year=2099&period=01&extra=x', '/api/expense-statistics?year=2099&year=2098&period=01', '/api/expense-statistics?year=2099&period=1', '/api/expense-statistics?year=2099&period=year&period=01', '/api/expense-statistics?year=20999&period=01'])('rejects invalid query %s', async (url) => {
  const f = fixture();
  try {
    const r = await f.app.inject({ url, headers: browser });
    expect(r.statusCode).toBe(400);
    expect(f.query.execute).not.toHaveBeenCalled();
    expect(r.headers['referrer-policy']).toBe('no-referrer');
  } finally {
    await f.app.close();
  }
});
test('denies anonymous and wrong-owner sessions', async () => {
  const f = fixture();
  try {
    expect((await f.app.inject('/api/expense-statistics?year=2099&period=01')).statusCode).toBe(401);
    f.session.subject = 'other';
    expect((await f.app.inject({ url: '/api/expense-statistics?year=2099&period=01', headers: browser })).statusCode).toBe(403);
    expect(f.query.execute).not.toHaveBeenCalled();
  } finally {
    await f.app.close();
  }
});

test('protected category projection includes CHF and strips private fields', async () => {
  const f = fixture();
  const category = { label: 'Food', amount: 20, chfAmount: 5, privateRate: 4 };
  f.query.execute.mockResolvedValue({
    availableYears: [2099], year: 2099, period: 'year',
    data: { currency: 'KZT', categories: [category] },
  });
  try {
    const response = await f.app.inject({
      url: '/api/expense-statistics?year=2099&period=year&view=category', headers: browser,
    });
    expect(response.json().data.categories).toEqual([{ label: 'Food', amount: 20, chfAmount: 5 }]);
    expect(response.body).not.toContain('privateRate');
  } finally { await f.app.close(); }
});

test('annual CHF points are projected without private fields', async () => {
  const f = fixture();
  const point = { key: '2099-01', amount: -2, privateCell: 'secret' };
  f.query.execute.mockResolvedValue({ availableYears: [2099], year: 2099, period: 'year', data: { currency: 'KZT', total: 9, points: [{ key: '2099-01', amount: 3 }], chfPoints: [point] } });
  try {
    const response = await f.app.inject({ url: '/api/expense-statistics?year=2099&period=year', headers: browser });
    expect(response.json().data.chfPoints).toEqual([{ key: '2099-01', amount: -2 }]);
    expect(response.body).not.toContain('privateCell');
  } finally { await f.app.close(); }
});
