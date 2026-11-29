import {deductionClassification,deductionObservation} from './deduction.js';
import type {DeductionClassification,DeductionObservation} from './deduction.js';
export interface EditRow { amount:string;currency:string }
export type EditReplacement={mode:'unchanged'}|{mode:'structured';rows:EditRow[]}|{mode:'custom';formula:string};
export interface EditSnapshot {date:string;categoryId:string;categoryLabel:string;storageCurrency:string;currencies:string[];currentCell:{formula:string|null;scalarValue:string|number|boolean|null;calculatedTotal:number|null;error:string|null};editor:{mode:'structured';rows:EditRow[]}|{mode:'custom';source:string};comment:{state:'none'|'editable'|'readonly';text:string|null;reason?:string};expectedVersion:string;canEdit:boolean;deduction?:DeductionClassification}
export interface EditCommand {date:string;categoryId:string;expectedVersion:string;replacement:EditReplacement;comment:{mode:'unchanged'}|{mode:'set';text:string};deduction?:{mode:'set';categoryId:string}|{mode:'remove'}}
export interface EditPreview {snapshot:EditSnapshot;proposedFormula:string|null;proposedComment:string|null;commentAction:'unchanged'|'create'|'update';hasChanges:boolean;canSave:boolean;proposalVersion:string;deduction?:DeductionObservation}
export interface EditOutcome {expense:'saved'|'not_saved'|'unchanged'|'unknown';comment:'not_requested'|'saved'|'failed'|'unknown';code?:string}
export type EditResult<T>={state:'ok';value:T}|{state:'error';code:string;reason?:string}|{state:'uncertain'};
export interface EditClient {snapshot(target:{date:string;categoryId:string},csrf:string):Promise<EditResult<EditSnapshot>>;preview(command:EditCommand,csrf:string):Promise<EditResult<EditPreview>>;save(command:EditCommand&{proposalVersion:string},csrf:string):Promise<EditResult<EditOutcome>>}
function object(value:unknown):Record<string,unknown>|null{return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:null;}
function text(value:unknown,max:number):value is string{return typeof value==='string'&&value.length<=max;}
function member<T extends string>(value:unknown,options:readonly T[]):value is T{return typeof value==='string'&&options.some(option=>option===value);}
const version=(value:unknown):value is string=>typeof value==='string'&&/^[A-Za-z0-9_-]{43}$/.test(value);
const currency=(value:unknown):value is string=>typeof value==='string'&&/^[A-Z]{3}$/.test(value);
function snapshotValue(value:unknown,target:{date:string;categoryId:string}):EditSnapshot|null {
 const raw=object(value),cell=object(raw?.currentCell),editor=object(raw?.editor),comment=object(raw?.comment);
 if(!raw||!cell||!editor||!comment||raw.date!==target.date||raw.categoryId!==target.categoryId||!text(raw.categoryLabel,200)||!currency(raw.storageCurrency)||!version(raw.expectedVersion)||typeof raw.canEdit!=='boolean'
  ||!Array.isArray(raw.currencies)||!raw.currencies.length||raw.currencies.length>200||!raw.currencies.every(currency)||new Set(raw.currencies).size!==raw.currencies.length
  ||!(cell.formula===null||text(cell.formula,50000)&&cell.formula.startsWith('='))||!(cell.calculatedTotal===null||typeof cell.calculatedTotal==='number'&&Number.isFinite(cell.calculatedTotal))
  ||!(cell.scalarValue===null||text(cell.scalarValue,50000)||typeof cell.scalarValue==='number'&&Number.isFinite(cell.scalarValue)||typeof cell.scalarValue==='boolean')||!(cell.error===null||text(cell.error,64))
  ||!member(comment.state,['none','editable','readonly'])||!(comment.text===null||text(comment.text,8192))||comment.state==='editable'&&comment.text===null||comment.state==='none'&&comment.text!==null)return null;
 let parsedEditor:EditSnapshot['editor'];
 if(editor.mode==='custom'&&text(editor.source,50000))parsedEditor={mode:'custom',source:editor.source};
 else if(editor.mode==='structured'&&Array.isArray(editor.rows)&&editor.rows.length>0&&editor.rows.length<=20){
  const rows:EditRow[]=[];for(const item of editor.rows){const row=object(item);if(!row||!text(row.amount,32)||!/^\d+(?:\.\d{1,6})?$/.test(row.amount)||!currency(row.currency)||!raw.currencies.includes(row.currency))return null;rows.push({amount:row.amount,currency:row.currency});}parsedEditor={mode:'structured',rows};
 }else return null;
 const deduction=raw.deduction===undefined?undefined:deductionClassification(raw.deduction,target.categoryId);if(raw.deduction!==undefined&&!deduction)return null;
 return {date:target.date,categoryId:target.categoryId,categoryLabel:raw.categoryLabel,storageCurrency:raw.storageCurrency,currencies:raw.currencies,currentCell:{formula:cell.formula,scalarValue:cell.scalarValue,calculatedTotal:cell.calculatedTotal,error:cell.error},editor:parsedEditor,comment:{state:comment.state,text:comment.text,...(text(comment.reason,64)?{reason:comment.reason}:{})},expectedVersion:raw.expectedVersion,canEdit:raw.canEdit,...(deduction?{deduction}:{})};
}
function previewValue(value:unknown,command:EditCommand):EditPreview|null {
 const raw=object(value),snapshot=snapshotValue(raw?.snapshot,command);
 if(!raw||!snapshot||snapshot.expectedVersion!==command.expectedVersion||!version(raw.proposalVersion)||typeof raw.hasChanges!=='boolean'||typeof raw.canSave!=='boolean'||raw.canSave&&!raw.hasChanges||!(raw.proposedFormula===null||text(raw.proposedFormula,50000)&&raw.proposedFormula.startsWith('='))||!(raw.proposedComment===null||text(raw.proposedComment,8192))||!member(raw.commentAction,['unchanged','create','update']))return null;
 const expected=command.deduction?.mode==='set'?command.deduction.categoryId:command.replacement.mode!=='custom'&&snapshot.deduction?.state==='linked'?snapshot.deduction.categoryId:undefined;const deduction=raw.deduction===undefined?undefined:deductionObservation(raw.deduction,command.date,command.categoryId,expected);if(raw.deduction!==undefined&&!deduction||(command.deduction||expected)&&!deduction)return null;
 return {snapshot,proposedFormula:raw.proposedFormula,proposedComment:raw.proposedComment,commentAction:raw.commentAction,hasChanges:raw.hasChanges,canSave:raw.canSave,proposalVersion:raw.proposalVersion,...(deduction?{deduction}:{})};
}
function outcomeValue(value:unknown):EditOutcome|null {
 const raw=object(value);if(!raw||!member(raw.expense,['saved','not_saved','unchanged','unknown'])||!member(raw.comment,['not_requested','saved','failed','unknown']))return null;
 return {expense:raw.expense,comment:raw.comment,...(member(raw.code,['calculation_error','post_save_check_unavailable','invalid_write_plan','reconnect_required','access_denied','rate_limited','write_rejected','outcome_unknown'])?{code:raw.code}:{})};
}
function payload(command:EditCommand):EditCommand {
 return {date:command.date,categoryId:command.categoryId,expectedVersion:command.expectedVersion,replacement:command.replacement.mode==='custom'?{mode:'custom',formula:command.replacement.formula}:command.replacement.mode==='structured'?{mode:'structured',rows:command.replacement.rows.map(row=>({amount:row.amount,currency:row.currency}))}:{mode:'unchanged'},comment:command.comment.mode==='set'?{mode:'set',text:command.comment.text}:{mode:'unchanged'},...(command.deduction?{deduction:command.deduction.mode==='set'?{mode:'set',categoryId:command.deduction.categoryId}:{mode:'remove'}}:{})};
}
export function createEditClient(request:typeof fetch=fetch):EditClient {
 async function exchange<T>(url:string,body:unknown,csrf:string,parse:(raw:unknown)=>T|null,mutation=false):Promise<EditResult<T>> {
  try {
   const response=await request(url,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify(body)});
   if(response.status===401)return {state:'error',code:'unauthenticated'};if(response.status===403)return {state:'error',code:'access_denied'};
   const content=await response.text();if(content.length>262144)return mutation?{state:'uncertain'}:{state:'error',code:'unavailable'};
   const raw:unknown=JSON.parse(content);
   if(!mutation&&response.status===200){const parsed=parse(raw);if(parsed)return {state:'ok',value:parsed};}
   if(mutation){const outcome=outcomeValue(raw);if(outcome&&(response.status===201||response.status===200&&outcome.expense==='unchanged'&&outcome.comment==='not_requested'||response.status===202&&(outcome.expense==='unknown'||outcome.comment==='unknown')||response.status===503&&(outcome.expense==='not_saved'||outcome.expense==='unchanged'&&outcome.comment==='failed'))){const parsed=parse(outcome);if(parsed)return {state:'ok',value:parsed};}}
   const error=object(object(raw)?.error),code=error?.code;
   const statuses:Record<string,number>={invalid_request:400,invalid_amount:400,invalid_comment:400,invalid_formula:400,unsupported_edit:409,cell_changed:409,proposal_changed:409,empty_target:409,mapping_invalid:409,year_not_configured:404,month_not_configured:404,invalid_date:400,writes_unavailable:503,mapping_unavailable:503,reconnect_required:503,sheets_unavailable:503,invalid_deduction:400,unsupported_deduction:409,deduction_changed:409};
   if(typeof code==='string'&&Object.hasOwn(statuses,code)&&statuses[code]===response.status)return {state:'error',code,...(member(error?.reason,['syntax','reference','function','limit','nonfinite','precedent','division_by_zero','round_places','comment_readonly'])?{reason:error.reason}:{})};
   return mutation?{state:'uncertain'}:{state:'error',code:'unavailable'};
  }catch{return mutation?{state:'uncertain'}:{state:'error',code:'unavailable'};}
 }
 return {snapshot:(target,csrf)=>exchange('/api/expenses/edit/snapshot',{date:target.date,categoryId:target.categoryId},csrf,raw=>snapshotValue(raw,target)),preview:(command,csrf)=>exchange('/api/expenses/edit/preview',payload(command),csrf,raw=>previewValue(raw,command)),save:(command,csrf)=>exchange('/api/expenses/edit',{...payload(command),proposalVersion:command.proposalVersion},csrf,outcomeValue,true)};
}
