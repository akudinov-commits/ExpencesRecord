import {expect,test,vi} from 'vitest';
import {createConfiguredApp} from '../../src/bootstrap/runtime.js';
import {parseAuthConfiguration} from '../../src/bootstrap/auth-config.js';
import {sessionCodec} from '../../src/infrastructure/auth-crypto.js';
import {authEnvironment} from '../support/config.js';
import {mappingEnvironment} from '../support/mapping.js';
import {writeMappingInput} from '../support/registration.js';
import type {SheetCell,SheetReader} from '../../src/application/ports/workbook.js';
async function headers(subject=authEnvironment.GOOGLE_ALLOWED_SUBJECT){const c=parseAuthConfiguration(authEnvironment),now=Math.floor(Date.now()/1000);return {origin:c.appOrigin,'x-csrf-token':'synthetic-csrf',cookie:`__Host-expences_session=${await sessionCodec(c.sessionKey,c.appOrigin).seal({subject,version:c.sessionVersion,csrf:'synthetic-csrf',issuedAt:now,expiresAt:now+604800})}`};}
test.each([authEnvironment.GOOGLE_ALLOWED_SUBJECT, 'second'])('portable runtime wires Edit for %s',async(subject)=>{
 const cells:SheetCell[]=[{row:1,column:3,value:'Synthetic groceries'},{row:16,column:1,value:43845},{row:39,column:6,value:7},{row:16,column:3,value:5,formula:'=5'}];
 const reader={listSheets:vi.fn<SheetReader['listSheets']>().mockResolvedValue([{title:'Synthetic January',sheetId:0,rowCount:65,columnCount:30}]),readCells:vi.fn<SheetReader['readCells']>().mockImplementation(async(_id,_title,b)=>structuredClone(cells.filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn)))};
 const dependencies={reader,readCredentials:{get:vi.fn(async()=>({subject:authEnvironment.GOOGLE_ALLOWED_SUBJECT,accessToken:'synthetic-read'}))},writeCredentials:{get:vi.fn(async()=>({subject:authEnvironment.GOOGLE_ALLOWED_SUBJECT,accessToken:'synthetic-write'}))},comments:{read:vi.fn(async()=>[])},writer:{execute:vi.fn(async()=>({expense:'saved' as const,comment:'saved' as const}))}};
 const app=createConfiguredApp({...authEnvironment,...mappingEnvironment(writeMappingInput()),GOOGLE_SECOND_ALLOWED_SUBJECT:'second',EXPENSE_WRITES_ENABLED:'true'},false,undefined,undefined,dependencies);
 try {
  const h=await headers(subject),identity={date:'2020-01-15',categoryId:'groceries'};
  const snapshot=await app.inject({method:'POST',url:'/api/expenses/edit/snapshot',headers:h,payload:identity});expect(snapshot.statusCode).toBe(200);
  const command={...identity,expectedVersion:snapshot.json().expectedVersion,replacement:{mode:'custom',formula:'=6'},comment:{mode:'set',text:'First comment'}};
  const preview=await app.inject({method:'POST',url:'/api/expenses/edit/preview',headers:h,payload:command});expect(preview.statusCode).toBe(200);expect(preview.json().commentAction).toBe('create');
  const save=await app.inject({method:'POST',url:'/api/expenses/edit',headers:h,payload:{...command,proposalVersion:preview.json().proposalVersion}});expect(save.statusCode).toBe(201);expect(dependencies.writer.execute).toHaveBeenCalledOnce();expect(dependencies.writeCredentials.get).toHaveBeenCalledOnce();
  dependencies.writeCredentials.get.mockResolvedValue({subject:'second',accessToken:'wrong-write'});expect((await app.inject({method:'POST',url:'/api/expenses/edit',headers:h,payload:{...command,proposalVersion:preview.json().proposalVersion}})).statusCode).toBe(403);expect(dependencies.writer.execute).toHaveBeenCalledOnce();
  dependencies.readCredentials.get.mockResolvedValue({subject:'second',accessToken:'wrong-read'});expect((await app.inject({method:'POST',url:'/api/expenses/edit/snapshot',headers:h,payload:identity})).statusCode).toBe(403);
 }finally{await app.close();}
});
test('missing Edit configuration remains protected and leaves health/login available',async()=>{
 const app=createConfiguredApp(authEnvironment,false);try{
  expect((await app.inject({method:'POST',url:'/api/expenses/edit/snapshot',payload:{date:'2020-01-15',categoryId:'groceries'}})).statusCode).toBe(401);
  expect((await app.inject('/api/health')).statusCode).toBe(200);expect((await app.inject('/api/auth/login')).statusCode).toBe(303);
 }finally{await app.close();}
});
