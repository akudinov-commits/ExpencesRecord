import { afterEach, expect, test, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createApp } from '../../src/bootstrap/create-app.js';
import { authFixture } from '../support/auth.js';
const apps: FastifyInstance[] = [];
afterEach(async () => { await Promise.all(apps.splice(0).map(app => app.close())); });
function fixture() {
 const auth = authFixture(); const query = { execute: vi.fn().mockResolvedValue({ month: '2099-01', categories: [{ id: 'food', label: 'Food', currency: 'KZT', secret: 'private-marker' }], rows: [], totals: [] }) };
 const app = createApp({ logger: false }, { service: auth.service, appOrigin: 'http://localhost:5173', secureCookies: false }, undefined, undefined, undefined, undefined, query); apps.push(app); return { ...auth, app, query };
}
const headers = { host: 'localhost:5173', cookie: 'expences_session_dev=synthetic-session' };
test('protects and projects the monthly overview', async () => {
 const f = fixture(); const response = await f.app.inject({ url: '/api/expense-overview?month=2099-01', headers });
 expect(response.statusCode).toBe(200); expect(f.query.execute).toHaveBeenCalledWith(f.session.subject, '2099-01'); expect(response.body).not.toContain('private-marker'); expect(response.headers['cache-control']).toBe('no-store'); expect(response.headers['referrer-policy']).toBe('no-referrer');
});
test('requires an allowed session', async () => { const f = fixture(); expect((await f.app.inject('/api/expense-overview?month=2099-01')).statusCode).toBe(401); f.session.subject = 'other'; expect((await f.app.inject({ url: '/api/expense-overview?month=2099-01', headers })).statusCode).toBe(403); });
test.each(['/api/expense-overview', '/api/expense-overview?month=bad', '/api/expense-overview?month=2099-01&month=2099-02', '/api/expense-overview?month=2099-01&extra=1'])('rejects invalid query %s', async url => { const f = fixture(); expect((await f.app.inject({ url, headers })).statusCode).toBe(400); expect(f.query.execute).not.toHaveBeenCalled(); });

test('projects comment text and status without private fields', async () => {
 const f=fixture(); f.query.execute.mockResolvedValue({month:'2099-01',categories:[],rows:[{date:'2099-01-01',mapped:true,cells:[{status:'empty',comments:['Hello'],secret:'private-marker'}]}],totals:[],commentsStatus:'available'});
 const response=await f.app.inject({url:'/api/expense-overview?month=2099-01',headers});
 expect(response.json().commentsStatus).toBe('available');expect(response.json().rows[0].cells[0].comments).toEqual(['Hello']);expect(response.body).not.toContain('private-marker');
});

test('controller suppresses comments outside available mapped cells and projects strings only',async()=>{
 const f=fixture(); f.query.execute.mockResolvedValue({month:'2099-01',categories:[],rows:[{date:'2099-01-01',mapped:false,cells:[{status:'unavailable',comments:['secret',{content:'private-marker'}]}]}],totals:[],commentsStatus:'unavailable'});
 const response=await f.app.inject({url:'/api/expense-overview?month=2099-01',headers}); expect(response.body).not.toContain('secret');expect(response.body).not.toContain('private-marker');
});
