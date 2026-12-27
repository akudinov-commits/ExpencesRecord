import {useEffect,useRef,useState} from 'react';
import type {RefObject} from 'react';
import type {EditClient,EditCommand,EditOutcome,EditPreview,EditResult,EditRow,EditSnapshot} from '../../api/expense-edit.js';
type Draft={mode:'structured'|'custom';rows:EditRow[];formula:string;comment:string;deductionId:string};
function initial(s:EditSnapshot):Draft{return {mode:s.editor.mode,rows:s.editor.mode==='structured'?s.editor.rows.map(r=>({...r})):[],formula:s.editor.mode==='custom'?s.editor.source:s.currentCell.formula??String(s.currentCell.scalarValue??''),comment:s.comment.text??'',deductionId:s.deduction?.state==='linked'?s.deduction.categoryId:''};}
export function editMessage(code:string,reason?:string):string {
 if(code==='cell_changed'||code==='proposal_changed')return 'The cell or its latest comment changed. Load the current cell and review your draft again.';
 if(code==='empty_target')return 'This cell is now empty. Use Add to record an expense.';
 if(code==='unauthenticated'||code==='access_denied')return 'Your sign-in is unavailable or no longer allows access.';
 if(code==='invalid_comment')return 'Enter a nonblank comment of up to 2,048 bytes. Clearing an existing comment is not supported.';
 if(code==='invalid_formula')return reason==='division_by_zero'?'The formula divides by zero. Check its amounts and references.':reason==='reference'?'The formula references an unavailable or unsupported cell. Keep the existing or configured currency references.':'Check the formula. Supported edits use arithmetic, SUM and ROUND, with complete parentheses and valid numeric arguments.';
 if(code==='invalid_amount'||code==='invalid_request')return 'Check amounts and currencies. Use nonnegative numbers with up to six decimal places.';
 if(code==='writes_unavailable')return 'Editing is currently disabled or unavailable.';
 if(code==='unsupported_edit')return 'This comment cannot be edited here. Earlier comments stay unchanged.';
 if(code==='invalid_deduction')return 'Choose a different deduction category.';
 if(code==='unsupported_deduction')return 'This deduction cannot be safely managed here. Use custom formula editing or inspect the sheet.';
 if(code==='deduction_changed')return 'The deduction changed. Load the current cell and review again.';
 return 'Could not load or validate the cell. Try loading it again.';
}
export function useExpenseEdit(client:EditClient,target:{date:string;categoryId:string},csrf:string,onBusyChange?:((busy:boolean)=>void),externalBlocked?:RefObject<boolean>) {
 const [snapshot,setSnapshot]=useState<EditSnapshot|null>(null),[draft,setDraft]=useState<Draft|null>(null),[review,setReview]=useState<{preview:EditPreview;command:EditCommand}|null>(null);
 const [saveCue,setSaveCue]=useState<'saving'|'saved'|null>(null);
 useEffect(()=>{if(saveCue!=='saved')return;const timer=setTimeout(()=>setSaveCue(null),500);return()=>clearTimeout(timer);},[saveCue]);
 const [busy,setBusy]=useState(false),[error,setError]=useState<{code:string;reason?:string}|null>(null),[conflict,setConflict]=useState(false),[unknown,setUnknown]=useState(false),[outcome,setOutcome]=useState<EditOutcome|null>(null),[discard,setDiscard]=useState(false),[commentOnly,setCommentOnly]=useState(false),[refreshed,setRefreshed]=useState(false);
 const lock=useRef(false),generation=useRef(0),baseline=useRef(''),saved=useRef(false),notify=useRef(onBusyChange);notify.current=onBusyChange;
 function start(){if(lock.current||externalBlocked?.current)return false;lock.current=true;if(externalBlocked)externalBlocked.current=true;setBusy(true);notify.current?.(true);return true;}
 function finish(){lock.current=false;if(externalBlocked)externalBlocked.current=false;setBusy(false);notify.current?.(false);}
 async function call<T>(work:()=>Promise<EditResult<T>>,mutation=false):Promise<EditResult<T>>{try{return await work();}catch{return mutation?{state:'uncertain'}:{state:'error',code:'unavailable'};}}
 function failure(result:Exclude<EditResult<unknown>,{state:'ok'}>){const value=result.state==='error'?result:{code:'unavailable'};setError(value);if(value.code==='cell_changed'||value.code==='proposal_changed')setConflict(true);setReview(null);}
 async function load(keep=false,recovery=false,changed=false){
  if(!start())return;setSaveCue(null);const epoch=++generation.current;setError(null);setReview(null);
  const result=await call(()=>client.snapshot({date:target.date,categoryId:target.categoryId},csrf));if(epoch!==generation.current)return;
  if(result.state==='ok'&&result.value.date===target.date&&result.value.categoryId===target.categoryId){const fresh=initial(result.value);setSnapshot(result.value);setDraft(current=>keep&&current?current:fresh);baseline.current=JSON.stringify(fresh);setConflict(false);setUnknown(false);setOutcome(null);setCommentOnly(recovery);setRefreshed(changed);setDiscard(false);}else {if(result.state==='error'&&result.code==='empty_target'){setSnapshot(null);setConflict(true);}failure(result.state==='ok'?{state:'error',code:'unavailable'}:result);}
  finish();
 }
 useEffect(()=>{lock.current=false;setSaveCue(null);setSnapshot(null);setDraft(null);setReview(null);setOutcome(null);setConflict(false);setUnknown(false);setCommentOnly(false);saved.current=false;void load();return()=>{generation.current++;lock.current=false;notify.current?.(false);};},[client,csrf,target.date,target.categoryId]);
 function edit(change:Partial<Draft>){if(lock.current||externalBlocked?.current)return;setDraft(value=>value?{...value,...change}:value);setReview(null);setError(null);}
 function command():EditCommand|null {
  if(!snapshot||!draft)return null;
  const original=snapshot.deduction?.state==='linked'?snapshot.deduction.categoryId:'';const deduction=!commentOnly&&draft.mode==='structured'&&draft.deductionId!==original?(draft.deductionId?{mode:'set' as const,categoryId:draft.deductionId}:{mode:'remove' as const}):undefined;
  return {date:target.date,categoryId:target.categoryId,expectedVersion:snapshot.expectedVersion,replacement:commentOnly?{mode:'unchanged'}:draft.mode==='custom'?{mode:'custom',formula:draft.formula}:{mode:'structured',rows:draft.rows.map(row=>({amount:row.amount.replace(',','.'),currency:row.currency}))},comment:snapshot.comment.state==='readonly'||draft.comment===(snapshot.comment.text??'')?{mode:'unchanged'}:{mode:'set',text:draft.comment},...(deduction?{deduction}:{})};
 }
 async function preview(convert=false){
  const input=command();if(!input||unknown||conflict||refreshed||!start())return;const epoch=generation.current;setError(null);
  const result=await call(()=>client.preview(input,csrf));if(epoch!==generation.current)return;
  if(result.state==='ok'){if(convert)setDraft(value=>value?{...value,mode:'custom',formula:result.value.proposedFormula??String(snapshot?.currentCell.scalarValue??'')}:value);else setReview({preview:result.value,command:input});}else failure(result);finish();
  if(result.state==='error'&&(result.code==='cell_changed'||result.code==='proposal_changed'))await load(true,commentOnly,true);
 }
 async function save(){
  if(!review||!review.preview.canSave||unknown||conflict||!start())return;setSaveCue('saving');const epoch=generation.current;
  const result=await call(()=>client.save({...review.command,proposalVersion:review.preview.proposalVersion},csrf),true);if(epoch!==generation.current)return;
  setSaveCue(result.state==='ok' && (result.value.expense==='saved'||result.value.comment==='saved') && (result.value.expense==='saved'||result.value.expense==='unchanged') && (result.value.comment==='saved'||result.value.comment==='not_requested') && !result.value.code ? 'saved' : null);
  if(result.state==='uncertain'||result.state==='ok'&&(result.value.expense==='unknown'||result.value.comment==='unknown')){setUnknown(true);setReview(null);setOutcome(result.state==='ok'?result.value:null);if(result.state==='ok'&&result.value.expense==='saved')saved.current=true;}
  else if(result.state==='error')failure(result);else{setOutcome(result.value);setReview(null);if(result.value.expense==='saved'||result.value.comment==='saved')saved.current=true;}finish();
  if(result.state==='error'&&(result.code==='cell_changed'||result.code==='proposal_changed'))await load(true,commentOnly,true);
 }
 const dirty=!!draft&&JSON.stringify(draft)!==baseline.current;
 return {saveCue,snapshot,draft,review,busy,error,conflict,unknown,outcome,discard,commentOnly,refreshed,saved,dirty,edit,load,preview,save,reapply:()=>setRefreshed(false),useLatest:()=>{if(snapshot){const fresh=initial(snapshot);setDraft(fresh);baseline.current=JSON.stringify(fresh);setRefreshed(false);}},cancel:()=>{if(lock.current||externalBlocked?.current)return false;setDiscard(dirty);return !dirty;},keep:()=>{if(!externalBlocked?.current)setDiscard(false);},back:()=>{if(!lock.current&&!externalBlocked?.current)setReview(null);}};
}
