import {expect,test,vi} from 'vitest';
import {createEditClient} from '../../src/api/expense-edit.js';
import {editSnapshot,editPreview} from '../support/expense-edit.js';
const target={date:editSnapshot.date,categoryId:editSnapshot.categoryId},command={...target,expectedVersion:editSnapshot.expectedVersion,replacement:{mode:'custom' as const,formula:'=6'},comment:{mode:'set' as const,text:'First comment'}};
const response=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status});
test('Edit transports set intent and retains safe review observation',async()=>{
 const deduction={state:'linked',categoryId:'alcohol',label:'Alcohol',date:target.date,currency:'KZT',observation:{status:'empty'}};const request=vi.fn<typeof fetch>().mockResolvedValue(response({...editPreview,deduction}));const cmd={...command,replacement:{mode:'unchanged' as const},deduction:{mode:'set' as const,categoryId:'alcohol'}};
 expect(await createEditClient(request).preview(cmd,'csrf')).toMatchObject({state:'ok',value:{deduction}});expect(JSON.parse(String(request.mock.calls[0]![1]?.body))).toMatchObject({deduction:cmd.deduction});
});
test.each(['wrong-reference','missing','wrong-date','self','nan'])('existing link rejects %s fresh review observation',async kind=>{
 const snapshot={...editSnapshot,deduction:{state:'linked',categoryId:'alcohol'}};const deduction={state:'linked',categoryId:kind==='wrong-reference'?'other':kind==='self'?target.categoryId:'alcohol',label:'Alcohol',date:kind==='wrong-date'?'2020-01-01':target.date,currency:'KZT',observation:{status:'recorded',amount:kind==='nan'?'bad':0}};const value={...editPreview,snapshot,...(kind==='missing'?{}:{deduction})};const cmd={...command,replacement:{mode:'unchanged' as const}};
 expect(await createEditClient(vi.fn<typeof fetch>().mockResolvedValue(response(value))).preview(cmd,'csrf')).toEqual({state:'error',code:'unavailable'});
});
test('snapshot is same-origin/no-store/CSRF protected and narrows away provider fields',async()=>{
 const request=vi.fn<typeof fetch>().mockResolvedValue(response({...editSnapshot,spreadsheetId:'private-marker',comment:{...editSnapshot.comment,postId:'private-post'}}));
 expect(await createEditClient(request).snapshot(Object.assign({...target},{range:'A1'}),'memory-csrf')).toEqual({state:'ok',value:editSnapshot});
 expect(request).toHaveBeenCalledExactlyOnceWith('/api/expenses/edit/snapshot',{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-CSRF-Token':'memory-csrf'},body:JSON.stringify(target)});
});
test('preview and save carry only reviewed Edit commands without Google targets or retries',async()=>{
 const request=vi.fn<typeof fetch>().mockResolvedValueOnce(response(editPreview)).mockResolvedValueOnce(response({expense:'saved',comment:'failed',code:'calculation_error'},201)),client=createEditClient(request);
 expect(await client.preview(Object.assign({...command},{postId:'private-marker'}),'csrf')).toEqual({state:'ok',value:editPreview});
 expect(await client.save({...command,proposalVersion:editPreview.proposalVersion},'csrf')).toEqual({state:'ok',value:{expense:'saved',comment:'failed',code:'calculation_error'}});
 expect(JSON.parse(String(request.mock.calls[0]![1]?.body))).toEqual(command);expect(request).toHaveBeenCalledTimes(2);
});
test.each(['wrong-date','version','rows','comment','currency','total'])('malformed %s snapshot fails closed',async state=>{
 const value:Record<string,unknown>={...structuredClone(editSnapshot)};if(state==='wrong-date')value.date='2020-01-01';if(state==='version')value.expectedVersion='bad';if(state==='rows')value.editor={mode:'structured',rows:[]};if(state==='comment')value.comment={state:'editable',text:null};if(state==='currency')value.currencies=['bad'];if(state==='total')value.currentCell={...editSnapshot.currentCell,calculatedTotal:'75'};
 const request=vi.fn<typeof fetch>().mockResolvedValue(response(value));expect(await createEditClient(request).snapshot(target,'csrf')).toEqual({state:'error',code:'unavailable'});
});
test.each(['timeout','bad-json','unexpected-status'])('uncertain save %s is not replayed',async state=>{
 const request=vi.fn<typeof fetch>();if(state==='timeout')request.mockRejectedValue(new Error('private-marker'));else request.mockResolvedValue(state==='bad-json'?new Response('{',{status:201}):response({expense:'saved',comment:'saved'},500));
 expect(await createEditClient(request).save({...command,proposalVersion:editPreview.proposalVersion},'csrf')).toEqual({state:'uncertain'});expect(request).toHaveBeenCalledOnce();
});
test.each([['cell_changed',409],['invalid_formula',400],['unauthenticated',401],['access_denied',403]] as const)('safe %s failure remains an error before confirmed mutation',async(code,status)=>{
 const request=vi.fn<typeof fetch>().mockResolvedValue(response({error:{code}},status));expect(await createEditClient(request).save({...command,proposalVersion:editPreview.proposalVersion},'csrf')).toEqual({state:'error',code});
});
