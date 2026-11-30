import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/bootstrap/create-app.js';
describe('statistics route availability', () => {
  it('protects the statistics route when authentication is unavailable', async () => {
    const app = createApp({ logger: false });
    const response = await app.inject({ method: 'GET', url: '/api/expense-statistics?year=2026&period=11' });
    expect(response.statusCode).toBe(503);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.headers['referrer-policy']).toBe('no-referrer');
    await app.close();
  });
});
