import {afterEach,expect,test,vi} from 'vitest';
import type {FastifyInstance} from 'fastify';
import {createApp} from '../../src/bootstrap/create-app.js';
import {authFixture} from '../support/auth.js';
import {EditError} from '../../src/application/ports/expense-cell-edit.js';
import type {ExpenseCellEditOperations,EditSnapshot} from '../../src/application/ports/expense-cell-edit.js';
const opened:FastifyInstance[]=[];afterEach(async()=>{await Promise.all(opened.splice(0).map(app=>app.close()));});
const input={date:'2020-01-15',categoryId:'groceries'};
const snapshot:EditSnapshot={...input,categoryLabel:'Synthetic groceries',storageCurrency:'KZT',currencies:['KZT','AED'],currentCell:{formula:'=5',scalarValue:null,calculatedTotal:5,error:null},editor:{mode:'structured',rows:[{amount:'5',currency:'KZT'}]},comment:{state:'none',text:null},expectedVersion:'v'.repeat(43),canEdit:true};
const headers={cookie:'expences_session_dev=sealed-session',origin:'http://localhost:5173','x-csrf-token':'bound-csrf','content-type':'application/json'};
function fixture() {
 const auth=authFixture();const operations={snapshot:vi.fn<ExpenseCellEditOperations['snapshot']>().mockResolvedValue(snapshot),preview:vi.fn<ExpenseCellEditOperations['preview']>().mockResolvedValue({snapshot,proposedFormula:'=6',proposedComment:null,commentAction:'unchanged',hasChanges:true,canSave:true,proposalVersion:'p'.repeat(43)}),save:vi.fn<ExpenseCellEditOperations['save']>().mockResolvedValue({expense:'saved',comment:'not_requested'})};
 const app=createApp({logger:false},{service:auth.service,appOrigin:headers.origin,secureCookies:false},undefined,undefined,operations);opened.push(app);return {app,operations,...auth};
}
test('Edit preview delegates a deduction intent and returns its safe observation',async()=>{
 const f=fixture();const deduction={state:'linked' as const,categoryId:'alcohol',label:'Synthetic alcohol',date:input.date,currency:'KZT',observation:{status:'empty' as const}};f.operations.preview.mockResolvedValue({snapshot:{...snapshot,deduction:{state:'none'}},proposedFormula:'=5-D16',proposedComment:null,commentAction:'unchanged',hasChanges:true,canSave:true,proposalVersion:'p'.repeat(43),deduction});const body={...input,expectedVersion:snapshot.expectedVersion,replacement:{mode:'unchanged'},comment:{mode:'unchanged'},deduction:{mode:'set',categoryId:'alcohol'}};
 const response=await f.app.inject({method:'POST',url:'/api/expenses/edit/preview',headers,payload:body});expect(response.statusCode).toBe(200);expect(f.operations.preview).toHaveBeenCalledWith(f.session.subject,body);expect(response.json().deduction).toEqual(deduction);expect(response.json().snapshot.deduction).toEqual({state:'none'});expect(response.headers['cache-control']).toBe('no-store');
});
test.each(['/api/expenses/edit/snapshot','/api/expenses/edit/preview','/api/expenses/edit'])('%s protects authentication, Origin and CSRF before operations',async url=>{
 const f=fixture();expect((await f.app.inject({method:'POST',url,payload:input})).statusCode).toBe(401);
 expect((await f.app.inject({method:'POST',url,headers:{...headers,origin:'https://attacker.invalid'},payload:input})).statusCode).toBe(403);
 expect((await f.app.inject({method:'POST',url,headers:{...headers,'x-csrf-token':'wrong'},payload:input})).statusCode).toBe(403);
 expect(f.operations.snapshot).not.toHaveBeenCalled();expect(f.operations.save).not.toHaveBeenCalled();
});
test.each([['/api/expenses/edit/snapshot','snapshot',200],['/api/expenses/edit/preview','preview',200],['/api/expenses/edit','save',201]] as const)('%s delegates fixed verified owner and returns no-store output',async(url,method,status)=>{
 const f=fixture(),response=await f.app.inject({method:'POST',url,headers,payload:input});expect(response.statusCode).toBe(status);expect(response.headers['cache-control']).toBe('no-store');expect(response.headers['referrer-policy']).toBe('no-referrer');expect(f.operations[method]).toHaveBeenCalledWith(f.session.subject,input);
});
test.each([{...input,spreadsheetId:'private-marker'},{...input,commentId:'other'},[],null])('invalid transport envelope never delegates',async payload=>{
 const f=fixture(),response=await f.app.inject({method:'POST',url:'/api/expenses/edit/snapshot',headers,payload:JSON.stringify(payload)});expect(response.statusCode).toBe(400);expect(f.operations.snapshot).not.toHaveBeenCalled();
});
test('unknown query and oversized envelopes cannot reach operations',async()=>{
 const f=fixture();expect((await f.app.inject({method:'POST',url:'/api/expenses/edit?range=A1',headers,payload:input})).statusCode).toBe(400);expect((await f.app.inject({method:'POST',url:'/api/expenses/edit',headers,payload:{...input,comment:'x'.repeat(17000)}})).statusCode).toBe(413);expect(f.operations.save).not.toHaveBeenCalled();
});
test.each([['invalid_formula',400],['cell_changed',409],['proposal_changed',409],['empty_target',409],['access_denied',403],['writes_unavailable',503]] as const)('maps application %s without leaking financial/provider payload',async(code,status)=>{
 const f=fixture();f.operations.save.mockRejectedValue(new EditError(code));const response=await f.app.inject({method:'POST',url:'/api/expenses/edit',headers,payload:input});expect(response.statusCode).toBe(status);expect(response.json()).toEqual({error:{code}});
});
test.each([['saved','failed',201],['unchanged','not_requested',200],['unknown','unknown',202],['not_saved','failed',503]] as const)('separate %s/%s outcomes remain truthful',async(expense,comment,status)=>{
 const f=fixture();f.operations.save.mockResolvedValue({expense,comment});const response=await f.app.inject({method:'POST',url:'/api/expenses/edit',headers,payload:input});expect(response.statusCode).toBe(status);expect(response.json()).toEqual({expense,comment});
});
