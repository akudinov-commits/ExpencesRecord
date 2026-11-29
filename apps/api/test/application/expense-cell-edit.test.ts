import {createHash} from 'node:crypto';
import {expect,test,vi} from 'vitest';
import {ExpenseCellEdit} from '../../src/application/expense-cell-edit.js';
import {parseMappingConfiguration} from '../../src/bootstrap/mapping-config.js';
import type {CellComment,EditReplacement} from '../../src/application/ports/expense-cell-edit.js';
import type {SheetCell,SheetReader} from '../../src/application/ports/workbook.js';
import type {ExpenseWriter} from '../../src/application/ports/expenses.js';
import {mappingEnvironment} from '../support/mapping.js';
import {writeMappingInput} from '../support/registration.js';
const owner='synthetic-owner',identity={date:'2020-01-15',categoryId:'groceries'};
function fixture(withDeduction=false) {
 const configuration={allowedSubject:owner,writesEnabled:true};
 const mapping=writeMappingInput();if(withDeduction)mapping.years[0]!.months[0]!.categories.push({id:'alcohol',label:'Synthetic alcohol',column:'D',storageCurrency:'KZT'});const config=parseMappingConfiguration(mappingEnvironment(mapping));
 const cells:SheetCell[]=[{row:1,column:3,value:'Synthetic groceries'},{row:16,column:1,value:43845},{row:39,column:6,value:7},{row:16,column:3,value:40,formula:'=(5)+(5*F39)'}];
 if(withDeduction)cells.push({row:1,column:4,value:'Synthetic alcohol'},{row:16,column:4,value:10});
 const threads:CellComment[]=[];
 const dependencies={mapping:{get:vi.fn(()=>config)},readCredentials:{get:vi.fn(async()=>({subject:owner,accessToken:'synthetic-read'}))},writeCredentials:{get:vi.fn(async()=>({subject:owner,accessToken:'synthetic-write'}))},
 reader:{listSheets:vi.fn<SheetReader['listSheets']>().mockResolvedValue([{title:'Synthetic January',sheetId:0,rowCount:65,columnCount:30}]),readCells:vi.fn<SheetReader['readCells']>().mockImplementation(async(_id,_title,b)=>structuredClone(cells.filter(c=>c.row>=b.startRow&&c.row<=b.endRow&&c.column>=b.startColumn&&c.column<=b.endColumn)))},
 comments:{read:vi.fn(async()=>structuredClone(threads))},writer:{execute:vi.fn<ExpenseWriter['execute']>().mockResolvedValue({expense:'saved',comment:'saved'})},fingerprint:{of:(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('base64url')}};
 const service=new ExpenseCellEdit(configuration,dependencies);
 const changed:EditReplacement={mode:'structured',rows:[{amount:'6',currency:'KZT'},{amount:'5',currency:'AED'}]};
 const command=async(replacement:EditReplacement=changed)=>({...identity,expectedVersion:(await service.snapshot(owner,identity)).expectedVersion,replacement,comment:{mode:'unchanged' as const}});
 return {service,dependencies,cells,threads,configuration,command,config};
}
test('Edit sets and removes a managed link through reviewed single-cell changes',async()=>{
 const f=fixture(true);const set={...await f.command({mode:'unchanged'}),deduction:{mode:'set' as const,categoryId:'alcohol'}};const preview=await f.service.preview(owner,set);expect(preview.hasChanges).toBe(true);expect(preview.proposedFormula).toContain('D16');await f.service.save(owner,{...set,proposalVersion:preview.proposalVersion});expect(f.dependencies.writer.execute.mock.calls[0]![0]).toMatchObject({row:16,column:3});
 f.cells.find(c=>c.row===16&&c.column===3)!.formula=preview.proposedFormula!;const remove={...await f.command({mode:'unchanged'}),deduction:{mode:'remove' as const}};const removed=await f.service.preview(owner,remove);expect(removed.hasChanges).toBe(true);expect(removed.proposedFormula).not.toContain('D16');
});
test('removing a link does not traverse the removed reference formula',async()=>{
 const f=fixture(true);f.cells.find(c=>c.row===16&&c.column===3)!.formula='=100-D16';f.cells.find(c=>c.row===16&&c.column===4)!.formula='=INDIRECT(1)';
 const cmd={...await f.command({mode:'unchanged'}),comment:{mode:'set' as const,text:'Synthetic note'},deduction:{mode:'remove' as const}};const preview=await f.service.preview(owner,cmd);expect(preview.proposedFormula).toBe('=100');expect(preview.deduction?.observation).toEqual({status:'recorded',amount:10});await f.service.save(owner,{...cmd,proposalVersion:preview.proposalVersion});expect(f.dependencies.writer.execute).toHaveBeenCalledExactlyOnceWith({spreadsheetId:'synthetic-workbook-id',sheetId:0,row:16,column:3,formula:'=100',comment:'Synthetic note'},'synthetic-write');
});
test('removal review binds the removed reference observation even when its amount is unchanged',async()=>{
 const f=fixture(true);f.cells.find(c=>c.row===16&&c.column===3)!.formula='=100-D16';const reference=f.cells.find(c=>c.row===16&&c.column===4)!;reference.formula='=INDIRECT(1)';const cmd={...await f.command({mode:'unchanged'}),deduction:{mode:'remove' as const}},preview=await f.service.preview(owner,cmd);reference.formula='=SUMIF(1,2)';await expect(f.service.save(owner,{...cmd,proposalVersion:preview.proposalVersion})).rejects.toMatchObject({code:'proposal_changed'});expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test('Edit rejects changed reference formula with the same effective value after review',async()=>{
 const f=fixture(true);const reference=f.cells.find(c=>c.row===16&&c.column===4)!;reference.formula='=F39+3';const command={...await f.command({mode:'unchanged'}),deduction:{mode:'set' as const,categoryId:'alcohol'}};const preview=await f.service.preview(owner,command);reference.formula='=F39+2+1';await expect(f.service.save(owner,{...command,proposalVersion:preview.proposalVersion})).rejects.toMatchObject({code:'proposal_changed'});expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test('Edit custom replacement remains complete and managed intent with custom text is rejected',async()=>{
 const f=fixture(true);f.cells.find(c=>c.row===16&&c.column===3)!.formula='=100-D16';const custom=await f.command({mode:'custom',formula:'=90'});const p=await f.service.preview(owner,custom);expect(p.proposedFormula).toBe('=90');await expect(f.service.preview(owner,{...custom,deduction:{mode:'set',categoryId:'alcohol'}})).rejects.toMatchObject({code:'invalid_deduction'});
});
test('managed selection cannot rewrite an unrecognized custom base even without an existing link',async()=>{
 const f=fixture(true);f.cells.find(c=>c.row===16&&c.column===3)!.formula='=SUM(10,5)';const cmd={...await f.command({mode:'unchanged'}),deduction:{mode:'set',categoryId:'alcohol'}};await expect(f.service.preview(owner,cmd)).rejects.toMatchObject({code:'unsupported_deduction'});expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
function thread(id='head-1',day='01'):CellComment{return {id,anchorId:'anchor-'+id,range:{sheetId:0,startRow:16,endRow:16,startColumn:3,endColumn:3},status:'OPEN',head:{id:'post-'+id,content:'Synthetic original',authorIsCaller:true,createdAt:`2026-11-${day}T10:00:00Z`,updatedAt:`2026-11-${day}T10:00:00Z`,deleted:false,action:''},replies:[]};}
test('fresh snapshot exposes only selected owner content, zero and exact custom fallback',async()=>{
 const f=fixture();const result=await f.service.snapshot(owner,identity);
 expect(result).toMatchObject({date:identity.date,categoryId:'groceries',currentCell:{formula:'=(5)+(5*F39)',calculatedTotal:40},editor:{mode:'structured',rows:[{amount:'5',currency:'KZT'},{amount:'5',currency:'AED'}]},comment:{state:'none',text:null},canEdit:true});
 expect(JSON.stringify(result)).not.toMatch(/synthetic-workbook|accessToken|sheetId|anchorId|postId/);expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
 const cell=f.cells.at(-1)!;delete cell.formula;cell.value=0;expect((await f.service.snapshot(owner,identity)).editor).toEqual({mode:'structured',rows:[{amount:'0',currency:'KZT'}]});
 cell.formula='=ODD_UNSUPPORTED(5)';expect((await f.service.snapshot(owner,identity)).editor).toEqual({mode:'custom',source:cell.formula});
});
test('replaces mixed terms once after preview and creates the first optional native comment',async()=>{
 const f=fixture();const input={...await f.command(),comment:{mode:'set' as const,text:'First synthetic comment'}};
 const p=await f.service.preview(owner,input);expect(p).toMatchObject({proposedFormula:'=(6)+(5*$F$39)',commentAction:'create',hasChanges:true,canSave:true});
 expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
 await f.service.save(owner,{...input,proposalVersion:p.proposalVersion});
 expect(f.dependencies.writer.execute).toHaveBeenCalledExactlyOnceWith({spreadsheetId:'synthetic-workbook-id',sheetId:0,row:16,column:3,formula:'=(6)+(5*$F$39)',comment:'First synthetic comment'},'synthetic-write');
});
test('comment-only update targets newest exact head without rewriting an opaque original',async()=>{
 const f=fixture();f.cells.at(-1)!.formula='=UNSUPPORTED(5)';f.threads.push(thread('old','01'),thread('new','02'));
 const input={...await f.command({mode:'unchanged'}),comment:{mode:'set' as const,text:'Edited latest only'}};
 const p=await f.service.preview(owner,input);expect(p.commentAction).toBe('update');
 await f.service.save(owner,{...input,proposalVersion:p.proposalVersion});
 expect(f.dependencies.writer.execute).toHaveBeenCalledExactlyOnceWith({spreadsheetId:'synthetic-workbook-id',sheetId:0,row:16,column:3,commentUpdate:{commentId:'new',postId:'post-new',content:'Edited latest only'}},'synthetic-write');
});
test('unchanged rows or custom text and blank absent comment cause no write or normalization',async()=>{
 const f=fixture();for(const replacement of [{mode:'structured' as const,rows:[{amount:'5',currency:'KZT'},{amount:'5',currency:'AED'}]},{mode:'custom' as const,formula:'=(5)+(5*F39)'}]){
 const input={...await f.command(replacement),comment:{mode:'set' as const,text:''}},p=await f.service.preview(owner,input);
 expect(p.hasChanges).toBe(false);expect(await f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).toEqual({expense:'unchanged',comment:'not_requested'});}
 expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test.each(['formula','new-comment','reply','resolved','content','mapping'])('%s changed after opening rejects before any write',async state=>{
 const f=fixture();f.threads.push(thread());const input=await f.command();
 if(state==='formula')f.cells.at(-1)!.formula='=99';
 if(state==='new-comment')f.threads.push(thread('new','02'));
 if(state==='reply')f.threads[0]!.replies.push({...f.threads[0]!.head,id:'reply'});
 if(state==='resolved')f.threads[0]!.status='RESOLVED';
 if(state==='content')f.threads[0]!.head.content='Manual edit';
 if(state==='mapping')f.config!.years[0]!.months[0]!.categories[0]!.label='Changed header';
 await expect(f.service.preview(owner,input)).rejects.toHaveProperty('code');expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test.each(['rate','proposal','precedent'])('%s changed after review is rejected',async state=>{
 const f=fixture();f.cells.push({row:12,column:4,value:3});f.cells.at(-2)!.formula='=5+D12';
 const input=await f.command({mode:'custom',formula:'=ROUND(SUM(5,D12)*F39,2)'}),p=await f.service.preview(owner,input);
 if(state==='rate')f.cells.find(c=>c.row===39)!.value=8;
 if(state==='precedent')f.cells.find(c=>c.row===12)!.value=4;
 await expect(f.service.save(owner,{...input,...(state==='proposal'?{replacement:{mode:'custom',formula:'=99'}}:{}),proposalVersion:p.proposalVersion})).rejects.toMatchObject({code:'proposal_changed'});expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test.each(['snapshot','preview','save'] as const)('%s independently authorizes before I/O',async method=>{
 const f=fixture();await expect(f.service[method]('other-owner',identity)).rejects.toMatchObject({code:'access_denied'});expect(f.dependencies.mapping.get).not.toHaveBeenCalled();expect(f.dependencies.reader.readCells).not.toHaveBeenCalled();
});
test('disabled writes and other refreshed subject cannot mutate',async()=>{
 const f=fixture();const input=await f.command(),p=await f.service.preview(owner,input);f.configuration.writesEnabled=false;
 await expect(f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).rejects.toMatchObject({code:'writes_unavailable'});f.configuration.writesEnabled=true;
 f.dependencies.writeCredentials.get.mockResolvedValue({subject:'other',accessToken:'other'});await expect(f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).rejects.toHaveProperty('code');expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test.each(['blank-comment','uneditable','malformed','arbitrary-reference','target-injection','empty-rows'])('rejects %s before writing',async state=>{
 const f=fixture();f.threads.push(thread());const input:Record<string,unknown>=await f.command();
 if(state==='blank-comment')input.comment={mode:'set',text:' '};if(state==='uneditable'){f.threads[0]!.head.authorIsCaller=false;input.expectedVersion=(await f.service.snapshot(owner,identity)).expectedVersion;input.comment={mode:'set',text:'Denied'};}
 if(state==='malformed')input.replacement={mode:'custom',formula:'=(5+6'};if(state==='arbitrary-reference')input.replacement={mode:'custom',formula:'=A1'};
 if(state==='target-injection')input.spreadsheetId='other';if(state==='empty-rows')input.replacement={mode:'structured',rows:[]};
 await expect(f.service.preview(owner,input)).rejects.toHaveProperty('code');expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test('partial and unknown writer outcomes are truthful and never automatically repeated',async()=>{
 const f=fixture(),input=await f.command(),p=await f.service.preview(owner,input);
 f.dependencies.writer.execute.mockResolvedValue({expense:'saved',comment:'failed'});expect(await f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).toEqual({expense:'saved',comment:'failed'});
 f.dependencies.writer.execute.mockClear().mockResolvedValue({expense:'unknown',comment:'unknown'});expect(await f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).toEqual({expense:'unknown',comment:'unknown'});expect(f.dependencies.writer.execute).toHaveBeenCalledOnce();
});
test('a manual change during validation reads is caught by the final cell/comment check',async()=>{
 const f=fixture(),input=await f.command(),p=await f.service.preview(owner,input);let reads=0;
 f.dependencies.comments.read.mockImplementation(async()=>{if(++reads===1)f.cells.at(-1)!.formula='=123';return structuredClone(f.threads);});
 await expect(f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).rejects.toHaveProperty('code');expect(f.dependencies.writer.execute).not.toHaveBeenCalled();
});
test('known expense success reports a post-save Google calculation error without rollback or replay',async()=>{
 const f=fixture(),input=await f.command(),p=await f.service.preview(owner,input);
 f.dependencies.writer.execute.mockImplementation(async()=>{f.cells.at(-1)!.error='DIVIDE_BY_ZERO';return {expense:'saved',comment:'not_requested'};});
 expect(await f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).toEqual({expense:'saved',comment:'not_requested',code:'calculation_error'});expect(f.dependencies.writer.execute).toHaveBeenCalledOnce();
});
test('failed post-save read does not relabel or replay a known successful write',async()=>{
 const f=fixture(),input=await f.command(),p=await f.service.preview(owner,input);
 f.dependencies.writer.execute.mockImplementation(async()=>{f.dependencies.reader.readCells.mockRejectedValue(new Error('private-read-marker'));return {expense:'saved',comment:'not_requested'};});
 expect(await f.service.save(owner,{...input,proposalVersion:p.proposalVersion})).toEqual({expense:'saved',comment:'not_requested',code:'post_save_check_unavailable'});expect(f.dependencies.writer.execute).toHaveBeenCalledOnce();
});
