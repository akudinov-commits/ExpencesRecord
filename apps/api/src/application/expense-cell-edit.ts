import { isAllowedSubject } from './allowed-subject.js';
import type { MappingConfigurationSource, SheetCell, SheetReader } from './ports/workbook.js';
import type { SheetsCredentials } from './ports/sheets-access.js';
import type { ExpenseFingerprint, ExpenseWriter, ExpenseOutcome, ExpenseWritePlan } from './ports/expenses.js';
import { EditError } from './ports/expense-cell-edit.js';
import type { ExpenseCellEditOperations, ExpenseCommentReader, EditSnapshot, EditPreview, EditCommand, EditTarget } from './ports/expense-cell-edit.js';
import { GetExpenseContext, MappingError } from './expense-context.js';
import { latestEditComment } from './edit-comments.js';
import { buildEditFormula, editReferences, recognizeDeduction, recognizeEditRows, referenceKey, validateEditFormula } from './edit-expression.js';
import { buildExpenseReferenceTerm } from './expense-formula.js';
import { DeductionDependencyError, inspectDeductionDependencies } from './deduction-dependencies.js';
import type { DeductionDependencyNode } from './deduction-dependencies.js';
export interface EditDependencies { mapping:MappingConfigurationSource;reader:SheetReader;readCredentials:SheetsCredentials;writeCredentials:SheetsCredentials;writer:ExpenseWriter;fingerprint:ExpenseFingerprint;comments:ExpenseCommentReader }
function envelope(value:unknown,keys:string[]):Record<string,unknown> {
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>!keys.includes(key)))throw new EditError('invalid_request');return value as Record<string,unknown>;
}
function identity(input:Record<string,unknown>):{date:string;categoryId:string} {
  if(typeof input.date!=='string'||typeof input.categoryId!=='string'||!/^[a-z][a-z0-9-]{0,63}$/.test(input.categoryId))throw new EditError('invalid_request');return {date:input.date,categoryId:input.categoryId};
}
function command(input:unknown,save=false):EditCommand&{proposalVersion?:string} {
  const body=envelope(input,['date','categoryId','expectedVersion','replacement','comment','deduction',...(save?['proposalVersion']:[])]),target=identity(body);
  if(typeof body.expectedVersion!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(body.expectedVersion))throw new EditError('invalid_request');
  const replacement=envelope(body.replacement,['mode','rows','formula']),comment=envelope(body.comment,['mode','text']);
  let result:EditCommand['replacement'];
  if(replacement.mode==='unchanged'&&Object.keys(replacement).length===1)result={mode:'unchanged'};
  else if(replacement.mode==='custom'&&typeof replacement.formula==='string'&&Object.keys(replacement).length===2)result={mode:'custom',formula:replacement.formula};
  else if(replacement.mode==='structured'&&Array.isArray(replacement.rows)&&replacement.rows.length>0&&replacement.rows.length<=20&&Object.keys(replacement).length===2)result={mode:'structured',rows:replacement.rows.map(item=>{const row=envelope(item,['amount','currency']);if(typeof row.amount!=='string'||typeof row.currency!=='string'||Object.keys(row).length!==2)throw new EditError('invalid_amount');return {amount:row.amount,currency:row.currency};})};
  else throw new EditError('invalid_request');
  let commentValue:EditCommand['comment'];
  if(comment.mode==='unchanged'&&Object.keys(comment).length===1)commentValue={mode:'unchanged'};
  else if(comment.mode==='set'&&typeof comment.text==='string'&&Object.keys(comment).length===2)commentValue={mode:'set',text:comment.text};else throw new EditError('invalid_comment');
  if(save&&(typeof body.proposalVersion!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(body.proposalVersion)))throw new EditError('invalid_request');
  let deduction:EditCommand['deduction'];if(body.deduction!==undefined){const value=envelope(body.deduction,['mode','categoryId']);if(value.mode==='remove'&&Object.keys(value).length===1)deduction={mode:'remove'};else if(value.mode==='set'&&typeof value.categoryId==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(value.categoryId)&&Object.keys(value).length===2)deduction={mode:'set',categoryId:value.categoryId};else throw new EditError('invalid_deduction');if(result.mode==='custom')throw new EditError('invalid_deduction');}
  return {...target,expectedVersion:body.expectedVersion,replacement:result,comment:commentValue,...(deduction?{deduction}:{}),...(save?{proposalVersion:body.proposalVersion as string}:{})};
}
function canonicalComments(comments:Awaited<ReturnType<ExpenseCommentReader['read']>>) {
  return comments.map(c=>({...c,replies:[...c.replies].sort((a,b)=>a.id.localeCompare(b.id))})).sort((a,b)=>a.id.localeCompare(b.id));
}
export class ExpenseCellEdit implements ExpenseCellEditOperations {
  constructor(private readonly configuration:{allowedSubject:string;secondAllowedSubject?:string|undefined;writesEnabled:boolean},private readonly dependencies:EditDependencies) {}
  private authorize(subject:string){if(!isAllowedSubject(subject,this.configuration))throw new EditError('access_denied');}
  private async load(subject:string,input:{date:string;categoryId:string},mutation:boolean) {
    const selection={date:input.date,categoryId:input.categoryId};
    const credential=await (mutation?this.dependencies.writeCredentials:this.dependencies.readCredentials).get();
    if(credential.subject!==this.configuration.allowedSubject)throw new EditError('access_denied');
    let budget=20000;const observed=new Map<string,SheetCell>();let metadata:Awaited<ReturnType<SheetReader['listSheets']>>=[];
    const reader:SheetReader={listSheets:async(id,token)=>{metadata=await this.dependencies.reader.listSheets(id,token);return metadata;},readCells:async(id,title,bounds,token)=>{
      const size=(bounds.endRow-bounds.startRow+1)*(bounds.endColumn-bounds.startColumn+1);if(!Number.isSafeInteger(size)||size<1||size>budget)throw new MappingError('mapping_invalid');budget-=size;
      const cells=await this.dependencies.reader.readCells(id,title,bounds,token),seen=new Set<string>();
      for(const cell of cells){const key=referenceKey(title,cell.row,cell.column);if(!Number.isSafeInteger(cell.row)||!Number.isSafeInteger(cell.column)||cell.row<bounds.startRow||cell.row>bounds.endRow||cell.column<bounds.startColumn||cell.column>bounds.endColumn||seen.has(key))throw new MappingError('mapping_invalid');seen.add(key);observed.set(key,cell);}return cells;
    }};
    const context=await new GetExpenseContext(this.configuration.allowedSubject,this.dependencies.mapping,{get:async()=>credential},reader,this.configuration.secondAllowedSubject).execute(subject,input.date);
    const category=context.categories.find(c=>c.id===input.categoryId);
    if(!category)throw new EditError('invalid_request');
    if(!category.storageCurrency||context.target.sheetId===undefined)throw new EditError('writes_unavailable');
    const target:EditTarget={...context.target,sheetId:context.target.sheetId,column:category.column};
    const readCell=async()=>{
      const cells=await reader.readCells(target.spreadsheetId,target.sheetTitle,{startRow:target.row,endRow:target.row,startColumn:target.column,endColumn:target.column},credential.accessToken);
      return cells[0];
    };
    const cell=await readCell();
    if(!cell||(!cell.formula&&!cell.error&&(cell.value===null||cell.value==='')))throw new EditError('empty_target');
    const comments=canonicalComments(await this.dependencies.comments.read(target,credential.accessToken));
    const selected=latestEditComment(comments,target);
    const recognized=cell.formula?recognizeDeduction(cell.formula,target.sheetTitle,target.row,context.categories.filter(c=>c.id!==category.id),context.currencies,category.storageCurrency):{state:'none' as const};
    const rows=recognizeEditRows(recognized.state==='linked'?{...cell,formula:recognized.base}:cell,context.currencies,category.storageCurrency,target.sheetTitle);
    const classification=!rows?{state:'custom' as const}:recognized;
    const source=cell.formula??String(cell.value??'');
    const stateVersion=(current:SheetCell|undefined,currentComments:typeof comments)=>this.dependencies.fingerprint.of([subject,selection,target,this.dependencies.mapping.get(),current?{formula:current.formula??null,scalar:current.formula?null:current.value,error:current.error??null}:null,canonicalComments(currentComments)]);
    const expectedVersion=stateVersion(cell,comments);
    const snapshot:EditSnapshot={...selection,categoryLabel:category.label,storageCurrency:category.storageCurrency,currencies:context.currencies.map(c=>c.code),
      currentCell:{formula:cell.formula??null,scalarValue:cell.formula?null:cell.value,calculatedTotal:typeof cell.value==='number'&&Number.isFinite(cell.value)?cell.value:null,error:cell.error??null},
      editor:rows?{mode:'structured',rows}:{mode:'custom',source},comment:selected.view,expectedVersion,canEdit:this.configuration.writesEnabled,deduction:classification.state==='linked'?{state:'linked',categoryId:classification.categoryId}:classification};
    const rates=context.currencies.flatMap(currency=>currency.rate?[currency.rate]:[]);
    const rateValues=rates.map(rate=>[referenceKey(rate.sheetTitle,rate.row,rate.column),observed.get(referenceKey(rate.sheetTitle,rate.row,rate.column))?.value]);
    return {snapshot,context,target,credential,cell,selected,readCell,stateVersion,reader,metadata,rateValues,classification};
  }
  async snapshot(subject:string,input:unknown):Promise<EditSnapshot>{this.authorize(subject);return (await this.load(subject,identity(envelope(input,['date','categoryId'])),false)).snapshot;}
  private async propose(subject:string,cmd:EditCommand,mutation:boolean) {
    const state=await this.load(subject,cmd,mutation),{snapshot,context,target,cell,credential}=state;
    if(cmd.expectedVersion!==snapshot.expectedVersion)throw new EditError('cell_changed');
    let formula:string|undefined;
    if(cmd.replacement.mode==='custom'&&cmd.replacement.formula!==(cell.formula??String(cell.value??'')))formula=cmd.replacement.formula;
    if(cmd.replacement.mode==='structured'&&(snapshot.editor.mode!=='structured'||JSON.stringify(snapshot.editor.rows)!==JSON.stringify(cmd.replacement.rows)))formula=buildEditFormula(cmd.replacement.rows,context.currencies,snapshot.storageCurrency,target.sheetTitle);
    const current=state.classification;let deduction:EditPreview['deduction'];let dependencies:unknown[]=[];let managedAction=false;
    if(cmd.deduction&&current.state==='custom')throw new EditError('unsupported_deduction');
    if(cmd.replacement.mode!=='custom'){
      const selectedId=cmd.deduction?.mode==='set'?cmd.deduction.categoryId:cmd.deduction?.mode==='remove'?undefined:current.state==='linked'?current.categoryId:undefined;
      const existingId=current.state==='linked'?current.categoryId:undefined;
      if(cmd.deduction?.mode==='remove'&&!existingId)throw new EditError('invalid_deduction');
      const selected=selectedId?context.categories.find(c=>c.id===selectedId):undefined;
      if(selectedId&&(!selected||selected.id===cmd.categoryId||!selected.storageCurrency))throw new EditError('invalid_deduction');
      const base=formula??(current.state==='linked'?current.base:cell.formula??`=${String(cell.value)}`);
      if(selected){const source=context.currencies.find(c=>c.code===selected.storageCurrency),storage=context.currencies.find(c=>c.code===snapshot.storageCurrency);if(!source||!storage)throw new EditError('invalid_deduction');const term=buildExpenseReferenceTerm(target.row,selected.column,source,storage,target.sheetTitle);if(formula!==undefined||selectedId!==existingId)formula=`${base}-(${term})`;}
      else if(existingId&&cmd.deduction?.mode==='remove')formula=base;
      if(selected||existingId&&cmd.deduction?.mode==='remove'){
        managedAction=true;
        const allowed=new Map<string,DeductionDependencyNode>();for(const c of context.categories){const key=referenceKey(target.sheetTitle,target.row,c.column);allowed.set(key,{key,sheet:target.sheetTitle,row:target.row,column:c.column,kind:'category'});}
        for(const currency of context.currencies){const r=currency.rate;if(r){const key=referenceKey(r.sheetTitle,r.row,r.column);if(allowed.has(key))throw new EditError('unsupported_deduction');allowed.set(key,{key,sheet:r.sheetTitle,row:r.row,column:r.column,kind:'rate'});}}
        const observedCategory=selected??context.categories.find(c=>c.id===existingId)!;
        const graphFormula=selected?(formula??cell.formula!):base;
        try{dependencies=await inspectDeductionDependencies(graphFormula,target.sheetTitle,referenceKey(target.sheetTitle,target.row,target.column),allowed,async node=>(await state.reader.readCells(target.spreadsheetId,node.sheet,{startRow:node.row,endRow:node.row,startColumn:node.column,endColumn:node.column},credential.accessToken))[0]);}catch(error){if(error instanceof DeductionDependencyError||error instanceof EditError)throw new EditError('unsupported_deduction');throw error;}
        if(!selected){const key=referenceKey(target.sheetTitle,target.row,observedCategory.column),node=allowed.get(key)!;const cells=await state.reader.readCells(target.spreadsheetId,target.sheetTitle,{startRow:target.row,endRow:target.row,startColumn:observedCategory.column,endColumn:observedCategory.column},credential.accessToken),reference=cells[0];const blank=!reference||!reference.formula&&(reference.value===null||reference.value==='');if(reference?.error||!blank&&(typeof reference?.value!=='number'||!Number.isFinite(reference.value)))throw new EditError('unsupported_deduction');dependencies.push({node,cell:reference??null,value:blank?0:reference!.value});}
        const item=dependencies.find(value=>(value as {node:DeductionDependencyNode}).node.key===referenceKey(target.sheetTitle,target.row,observedCategory.column)) as {cell:SheetCell|null;value:number}|undefined;if(!item||!observedCategory.storageCurrency)throw new EditError('unsupported_deduction');
        const blank=!item.cell||!item.cell.formula&&(item.cell.value===null||item.cell.value==='');deduction={state:'linked',categoryId:observedCategory.id,label:observedCategory.label,date:cmd.date,currency:observedCategory.storageCurrency,observation:blank?{status:'empty'}:{status:'recorded',amount:item.value}};
      }
    }
    const precedents:[string,number][]=[];
    if(formula!==undefined&&!managedAction) {
      const allowed=new Set(context.currencies.flatMap(currency=>currency.rate?[referenceKey(currency.rate.sheetTitle,currency.rate.row,currency.rate.column)]:[]));
      if(cell.formula)try{for(const ref of editReferences(cell.formula,target.sheetTitle))allowed.add(ref.key);}catch(error){if(!(error instanceof EditError))throw error;}
      const references=editReferences(formula,target.sheetTitle),values=new Map<string,number>();
      for(const ref of references) {
        if(!allowed.has(ref.key)||ref.key===referenceKey(target.sheetTitle,target.row,target.column))throw new EditError('invalid_formula','reference');
        const sheet=state.metadata.find(s=>s.title.toLowerCase()===ref.sheet.toLowerCase());if(!sheet||ref.row>sheet.rowCount||ref.column>sheet.columnCount)throw new EditError('invalid_formula','reference');
        const cells=await state.reader.readCells(target.spreadsheetId,sheet.title,{startRow:ref.row,endRow:ref.row,startColumn:ref.column,endColumn:ref.column},credential.accessToken),value=cells[0];
        if(!value||value.error||typeof value.value!=='number'||!Number.isFinite(value.value))throw new EditError('invalid_formula','precedent');values.set(ref.key,value.value);precedents.push([ref.key,value.value]);
      }
      validateEditFormula(formula,target.sheetTitle,allowed,values,referenceKey(target.sheetTitle,target.row,target.column));
    }
    let commentAction:EditPreview['commentAction']='unchanged';let text:string|undefined;
    if(cmd.comment.mode==='set') {
      if(new TextEncoder().encode(cmd.comment.text).length>2048)throw new EditError('invalid_comment');
      if(snapshot.comment.state==='none'){if(cmd.comment.text.trim()){commentAction='create';text=cmd.comment.text;}}
      else if(cmd.comment.text!==snapshot.comment.text){if(!cmd.comment.text.trim())throw new EditError('invalid_comment');if(snapshot.comment.state!=='editable')throw new EditError('unsupported_edit','comment_readonly');commentAction='update';text=cmd.comment.text;}
    }
    const plan:ExpenseWritePlan={spreadsheetId:target.spreadsheetId,sheetId:target.sheetId,row:target.row,column:target.column,...(formula===undefined?{}:{formula}),
      ...(commentAction==='create'?{comment:text!}:commentAction==='update'?{commentUpdate:{commentId:state.selected.selected!.id,postId:state.selected.selected!.head.id,content:text!}}:{})};
    const hasChanges=formula!==undefined||commentAction!=='unchanged';
    const proposalVersion=this.dependencies.fingerprint.of([cmd,plan,state.rateValues,precedents,dependencies]);
    const preview:EditPreview={snapshot,proposedFormula:formula??cell.formula??null,proposedComment:text??snapshot.comment.text,commentAction,hasChanges,canSave:snapshot.canEdit&&hasChanges,proposalVersion,...(deduction?{deduction}:{})};
    return {state,preview,plan};
  }
  async preview(subject:string,input:unknown):Promise<EditPreview>{this.authorize(subject);return (await this.propose(subject,command(input),false)).preview;}
  async save(subject:string,input:unknown):Promise<ExpenseOutcome> {
    this.authorize(subject);if(!this.configuration.writesEnabled)throw new EditError('writes_unavailable');
    const parsed=command(input,true),{proposalVersion,...cmd}=parsed;
    const {state,preview,plan}=await this.propose(subject,cmd,true);
    if(preview.proposalVersion!==proposalVersion)throw new EditError('proposal_changed');
    if(!preview.hasChanges)return {expense:'unchanged',comment:'not_requested'};
    // Final selected-cell/comment read follows all validation I/O. This detects staleness, not the remaining dispatch race.
    const current=await state.readCell(),comments=await this.dependencies.comments.read(state.target,state.credential.accessToken);
    if(state.stateVersion(current,comments)!==preview.snapshot.expectedVersion)throw new EditError('cell_changed');
    const outcome=await this.dependencies.writer.execute(plan,state.credential.accessToken);
    if(outcome.expense==='saved'&&plan.formula!==undefined) {
      try{const observed=await state.readCell();if(observed?.error)return {...outcome,code:'calculation_error'};}
      catch{return {...outcome,code:'post_save_check_unavailable'};}
    }
    return outcome;
  }
}
