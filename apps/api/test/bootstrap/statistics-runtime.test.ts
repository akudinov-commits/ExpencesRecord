import { expect, test, vi } from 'vitest';
import { createConfiguredApp } from '../../src/bootstrap/runtime.js';
import { sessionCodec } from '../../src/infrastructure/auth-crypto.js';
import { parseAuthConfiguration } from '../../src/bootstrap/auth-config.js';
import { authEnvironment } from '../support/config.js';
import { mappingEnvironment } from '../support/mapping.js';
import type { SheetReader } from '../../src/application/ports/workbook.js';
test.each([authEnvironment.GOOGLE_ALLOWED_SUBJECT, 'second'])('statistics for %s uses owner credentials', async (subject) => {
  const config = parseAuthConfiguration(authEnvironment);
  const now = Math.floor(Date.now() / 1000);
  const cookie = `__Host-expences_session=${await sessionCodec(config.sessionKey, config.appOrigin).seal({ subject, version: config.sessionVersion, csrf: 'synthetic', issuedAt: now, expiresAt: now + 604800 })}`;
  const reader = { listSheets: vi.fn<SheetReader['listSheets']>().mockResolvedValue([{ title: 'Synthetic January', rowCount: 65, columnCount: 30 }, { title: 'Totals', rowCount: 30, columnCount: 10 }]), readCells: vi.fn<SheetReader['readCells']>().mockImplementation(async (_id, title, b) => [{ row: 2, column: 1, value: (Date.UTC(2099, 0, 1) - Date.UTC(1899, 11, 30)) / 86400000 }, { row: 2, column: 2, value: 0 }, { row: 38, column: 2, value: 25 }].filter(c => title === 'Synthetic January' && c.row >= b.startRow && c.row <= b.endRow && c.column >= b.startColumn && c.column <= b.endColumn)) };
  const credentials = { get: vi.fn(async () => ({ subject: config.allowedSubject, accessToken: 'synthetic' })) };
  const stats = JSON.stringify({ years: [{ year: 2099, annualTotal: { sheetTitle: 'Totals', cell: 'E17' }, months: [{ month: 1, dailyTotalColumn: 'B', monthlyTotalCell: 'B38' }] }] });
  const app = createConfiguredApp({ ...authEnvironment, ...mappingEnvironment(), GOOGLE_SECOND_ALLOWED_SUBJECT: 'second', EXPENSE_STATISTICS_JSON: stats }, false, { reader, credentials });
  try {
    const response = await app.inject({ url: '/api/expense-statistics?year=2099&period=01', headers: { cookie } });
    expect(response.statusCode).toBe(200);
    expect(response.json().data.total).toBe(25);
    expect(response.json().data.points[0]).toEqual({ key: '2099-01-01', amount: 0 });
    credentials.get.mockResolvedValue({subject:'second',accessToken:'wrong'});expect((await app.inject({url:'/api/expense-statistics?year=2099&period=01',headers:{cookie}})).statusCode).toBe(403);
  } finally {
    await app.close();
  }
});
test.each([undefined, '{bad-json'])('missing or invalid statistics leaves protected session and context behavior independent: %s', async (raw) => {
  const config = parseAuthConfiguration(authEnvironment);
  const now = Math.floor(Date.now() / 1000);
  const cookie = `__Host-expences_session=${await sessionCodec(config.sessionKey, config.appOrigin).seal({ subject: config.allowedSubject, version: config.sessionVersion, csrf: 'synthetic', issuedAt: now, expiresAt: now + 604800 })}`;
  const app = createConfiguredApp({ ...authEnvironment, ...mappingEnvironment(), EXPENSE_STATISTICS_JSON: raw }, false);
  try {
    expect((await app.inject({ url: '/api/expense-statistics?year=2099&period=01', headers: { cookie } })).statusCode).toBe(503);
    expect((await app.inject({ url: '/api/auth/session', headers: { cookie } })).statusCode).toBe(200);
    const context = await app.inject({ url: '/api/expense-context?date=2099-01-15', headers: { cookie } });
    expect(context.json().error.code).toBe('reconnect_required');
  } finally {
    await app.close();
  }
});
test('category mode returns bounded month and year sources through the protected route', async () => {
  const config = parseAuthConfiguration(authEnvironment);
  const now = Math.floor(Date.now() / 1000);
  const cookie = `__Host-expences_session=${await sessionCodec(config.sessionKey, config.appOrigin).seal({ subject: config.allowedSubject, version: config.sessionVersion, csrf: 'synthetic', issuedAt: now, expiresAt: now + 604800 })}`;
  const cells = [{row:39,column:9,value:'Food'}, {row:40,column:9,value:'Zero'}, {row:41,column:9,value:'Missing'}, {row:39,column:10,value:12}, {row:40,column:10,value:0}, {row:21,column:1,value:'Annual'}, {row:21,column:15,value:-5}];
  const reader = { listSheets: vi.fn<SheetReader['listSheets']>().mockResolvedValue([{title:'Synthetic January',rowCount:65,columnCount:30},{title:'Totals',rowCount:65,columnCount:30}]), readCells: vi.fn<SheetReader['readCells']>().mockImplementation(async (_id,_title,b) => cells.filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn)) };
  const credentials = {get:vi.fn(async()=>({subject:config.allowedSubject,accessToken:'synthetic'}))};
  const stats=JSON.stringify({years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},annualCategories:{labels:'A21:A23',amounts:'O21:O23'},months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',categories:{labels:'I39:I41',amounts:'J39:J41'}}]}]});
  const app=createConfiguredApp({...authEnvironment,...mappingEnvironment(),EXPENSE_STATISTICS_JSON:stats},false,{reader,credentials});
  try {
    const month=await app.inject({url:'/api/expense-statistics?year=2099&period=01&view=category',headers:{cookie}});
    expect(month.statusCode).toBe(200);
    expect(month.json().data).toEqual({currency:'KZT',categories:[{label:'Food',amount:12},{label:'Zero',amount:0},{label:'Missing',amount:null}]});
    const annual=await app.inject({url:'/api/expense-statistics?year=2099&period=year&view=category',headers:{cookie}});
    expect(annual.json().data).toEqual({currency:'KZT',categories:[{label:'Annual',amount:-5}]});
    expect(reader.readCells.mock.calls.map(c=>c[2])).toEqual([{startRow:39,endRow:41,startColumn:9,endColumn:9},{startRow:39,endRow:41,startColumn:10,endColumn:10},{startRow:21,endRow:23,startColumn:1,endColumn:1},{startRow:21,endRow:23,startColumn:15,endColumn:15}]);
    expect((await app.inject('/api/expense-statistics?year=2099&period=01&view=category')).statusCode).toBe(401);
    expect((await app.inject({url:'/api/expense-statistics?year=2099&period=01&view=category&view=category',headers:{cookie}})).statusCode).toBe(400);
  } finally { await app.close(); }
});

test('protected route projects configured CHF amounts without addresses', async () => {
  const config = parseAuthConfiguration(authEnvironment);
  const now = Math.floor(Date.now() / 1000);
  const cookie = `__Host-expences_session=${await sessionCodec(config.sessionKey, config.appOrigin).seal({ subject: config.allowedSubject, version: config.sessionVersion, csrf: 'synthetic', issuedAt: now, expiresAt: now + 604800 })}`;
  const reader = { listSheets: vi.fn<SheetReader['listSheets']>().mockResolvedValue([{title:'Synthetic January',rowCount:65,columnCount:30},{title:'Totals',rowCount:30,columnCount:30}]), readCells: vi.fn<SheetReader['readCells']>().mockImplementation(async (_id,title,b) => (title === 'Totals' ? [{row:17,column:11,value:12},{row:16,column:11,value:0}] : [{row:37,column:5,value:0}]).filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn)) };
  const credentials = { get: vi.fn(async () => ({ subject: config.allowedSubject, accessToken: 'synthetic' })) };
  const stats = JSON.stringify({years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},annualChfTotals:{total:'K17',core:'K16',ticketsAndHotels:'L16'},months:[{month:1,dailyTotalColumn:'B',monthlyTotalCell:'B38',monthlyChfTotalCell:'E37'}]}]});
  const app = createConfiguredApp({...authEnvironment,...mappingEnvironment(),EXPENSE_STATISTICS_JSON:stats},false,{reader,credentials});
  try {
    expect((await app.inject('/api/expense-statistics?year=2099&period=01')).statusCode).toBe(401);
    const month = await app.inject({url:'/api/expense-statistics?year=2099&period=01',headers:{cookie}});
    expect(month.json().data.chf).toEqual({total:0});
    const annual = await app.inject({url:'/api/expense-statistics?year=2099&period=year',headers:{cookie}});
    expect(annual.json().data.chf).toEqual({total:12,core:0,ticketsAndHotels:null});
    expect(annual.body).not.toMatch(/K17|K16|L16|sheetTitle/);
  } finally { await app.close(); }
});

test('protected annual category route projects CHF equivalents without the private rate', async () => {
  const config = parseAuthConfiguration(authEnvironment); const now = Math.floor(Date.now()/1000);
  const cookie = `__Host-expences_session=${await sessionCodec(config.sessionKey,config.appOrigin).seal({subject:config.allowedSubject,version:config.sessionVersion,csrf:'synthetic',issuedAt:now,expiresAt:now+604800})}`;
  const reader = {listSheets:vi.fn<SheetReader['listSheets']>().mockResolvedValue([{title:'Totals',rowCount:65,columnCount:30}]),readCells:vi.fn<SheetReader['readCells']>().mockImplementation(async (_id,_title,b)=>[{row:21,column:1,value:'Food'},{row:21,column:2,value:20},{row:2,column:10,value:4}].filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn))};
  const credentials={get:vi.fn(async()=>({subject:config.allowedSubject,accessToken:'synthetic'}))};
  const stats=JSON.stringify({years:[{year:2099,annualTotal:{sheetTitle:'Totals',cell:'E17'},annualCategories:{labels:'A21:A21',amounts:'B21:B21'},annualCategoriesChfRateCell:'J2',months:[]}]});
  const app=createConfiguredApp({...authEnvironment,...mappingEnvironment(),EXPENSE_STATISTICS_JSON:stats},false,{reader,credentials});
  try { const r=await app.inject({url:'/api/expense-statistics?year=2099&period=year&view=category',headers:{cookie}}); expect(r.statusCode).toBe(200); expect(r.json().data.categories).toEqual([{label:'Food',amount:20,chfAmount:5}]); expect(r.body).not.toMatch(/J2|rate|sheetTitle/i); } finally {await app.close();}
});
