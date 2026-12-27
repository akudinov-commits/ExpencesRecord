import { useEffect, useRef, useState } from 'react';
import type { ApiFailure, ApiResult, ExpenseClient, ExpenseDraft, ExpenseOutcome, ExpensePreview } from '../../api/expenses.js';
import type { useExpenseDraft } from './draft.js';
import type { ReviewedExpense } from './ExpenseReview.js';
import { requiresConfirmation, reviewedMutation } from './confirmation.js';
import { expenseMessage } from './messages.js';
export interface PendingComment { id: number; draft: ExpenseDraft; categoryLabel: string; status: 'failed' | 'unknown'; preview: ExpensePreview | null }
export function useExpenseRegistration(client: ExpenseClient, csrf: string, draft: ReturnType<typeof useExpenseDraft>, blocked: {current:boolean}, onBusyChange: ((busy:boolean)=>void)|undefined, navigationBlocked: {current:boolean}, onSaved?: (currency:string, category:string)=>void) {
  const [saveCue,setSaveCue]=useState<'checking'|'saving'|'saved'|'saved-comment'|null>(null);
  useEffect(()=>{if(saveCue!=='saved'&&saveCue!=='saved-comment')return;const timer=setTimeout(()=>setSaveCue(null),500);return()=>clearTimeout(timer);},[saveCue]);
  const [review,setReview]=useState<ReviewedExpense|null>(null);const [previewing,setPreviewing]=useState(false);const [saving,setSaving]=useState(false);
  const [feedback,setFeedback]=useState<{text:string;tone:'success'|'warning'|'error'}|null>(null);const [unknownExpense,setUnknownExpense]=useState(0);const [dismissedUnknown,setDismissedUnknown]=useState(0);const [authRequired,setAuthRequired]=useState(false);
  const [comments,setComments]=useState<PendingComment[]>([]);const nextComment=useRef(0);const pending=useRef(false);const forceReview=useRef(false);const mounted=useRef(true);
  const notify=useRef(onBusyChange);notify.current=onBusyChange;
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;blocked.current=false;navigationBlocked.current=false;notify.current?.(false);};},[blocked,navigationBlocked]);
  function failure(code:ApiFailure){setFeedback({text:expenseMessage(code),tone:'error'});if(['unauthenticated','access_denied','invalid_csrf'].includes(code))setAuthRequired(true);}
  function beginMutation(){setSaveCue('saving');pending.current=true;blocked.current=true;navigationBlocked.current=true;setSaving(true);notify.current?.(true);}
  function endMutation(){pending.current=false;blocked.current=false;navigationBlocked.current=false;if(mounted.current){setSaving(false);notify.current?.(false);}}
  async function writeEntry(selected:ReviewedExpense,fromPreview=false){
    if(pending.current||navigationBlocked.current&&!fromPreview||authRequired||!selected.preview.canSave||!selected.preview.proposedFormula||selected.revision!==draft.revision.current||!mounted.current){if(fromPreview&&mounted.current){setSaveCue(null);navigationBlocked.current=false;notify.current?.(false);}return;}
    beginMutation();let response:ApiResult<ExpenseOutcome>;
    try{response=await client.save(reviewedMutation(selected.draft,selected.preview),csrf);}catch{response={state:'uncertain'};}
    if(!mounted.current){endMutation();return;}
    setReview(null);
    if(response.state==='ok'&&response.value.expense==='saved'){
      const comment=response.value.comment;onSaved?.(selected.draft.currency, selected.draft.categoryId);setUnknownExpense(0);setDismissedUnknown(0);forceReview.current=false;draft.clear();draft.refresh();
      if(comment==='saved'||comment==='not_requested'){setFeedback(null);setSaveCue(comment==='saved'?'saved-comment':'saved');}else {setSaveCue(null);setFeedback({tone:'warning',text:comment==='failed'?'Expense saved. Comment was not added.':'Expense saved. The comment result could not be confirmed.'});}
      if(selected.draft.comment&&(comment==='failed'||comment==='unknown'))setComments(values=>[...values,{id:++nextComment.current,draft:selected.draft,categoryLabel:selected.categoryLabel??selected.draft.categoryId,status:comment,preview:null}]);
    }else if(response.state==='error'){
      setSaveCue(null);failure(response.code);if(response.code==='cell_changed'||response.code==='acknowledgment_required'){
        forceReview.current=true;setPreviewing(true);let fresh:ApiResult<ExpensePreview>;
        try{fresh=await client.preview(selected.draft,csrf);}catch{fresh={state:'error',code:'unavailable'};}
        if(!mounted.current){endMutation();return;}setPreviewing(false);
        if(fresh.state==='ok'&&selected.revision===draft.revision.current){setFeedback(null);setReview({...selected,preview:fresh.value,changed:true});}
        else if(fresh.state==='error')failure(fresh.code);else failure('unavailable');
      }
    }else if(response.state==='ok'&&response.value.expense==='not_saved'){setSaveCue(null);setFeedback({tone:'warning',text:'Expense was not saved.'});}
    else{setSaveCue(null);setFeedback(null);setUnknownExpense(value=>value+1);forceReview.current=true;}
    endMutation();
  }
  async function submit(){
    if(pending.current||navigationBlocked.current||authRequired)return;const command=draft.prepare();if(!command)return;
    const revision=draft.revision.current;pending.current=true;navigationBlocked.current=true;notify.current?.(true);setPreviewing(true);setSaveCue('checking');setFeedback(null);let response:ApiResult<ExpensePreview>;
    try{response=await client.preview(command,csrf);}catch{response={state:'error',code:'unavailable'};}
    pending.current=false;if(!mounted.current)return;setPreviewing(false);if(revision!==draft.revision.current){setSaveCue(null);navigationBlocked.current=false;notify.current?.(false);return;}
    if(response.state!=='ok'){setSaveCue(null);navigationBlocked.current=false;notify.current?.(false);if(response.state==='error')failure(response.code);return;}
    const known=draft.context?.categories.find(category=>category.id===command.categoryId)?.deduction;
    const deductionChanged=known?.state==='linked'&&response.value.deduction?.categoryId!==known.categoryId;
    const observed=draft.context?.categories.find(category=>category.id===command.categoryId)?.recordedExpense;const cell=response.value.currentCell;
    const changed=observed?.date===command.date&&(observed.status==='empty'?cell.hasData:observed.status==='recorded'?!cell.hasData||observed.formula!==cell.formula||(observed.formula===null&&observed.amount!==cell.scalarValue):false);
    const selected:ReviewedExpense={draft:command,preview:response.value,revision,changed:changed||deductionChanged,categoryLabel:draft.context?.categories.find(category=>category.id===command.categoryId)?.label??command.categoryId};
    if(requiresConfirmation(command,response.value,forceReview.current||changed||deductionChanged)){setSaveCue(null);setReview(selected);navigationBlocked.current=false;notify.current?.(false);}else await writeEntry(selected,true);
  }
  function back(){if(blocked.current||navigationBlocked.current)return;draft.invalidate();setReview(null);}
  async function reviewComment(id:number){
    const comment=comments.find(value=>value.id===id);if(!comment||pending.current||navigationBlocked.current||authRequired)return;
    pending.current=true;navigationBlocked.current=true;notify.current?.(true);setPreviewing(true);let response:ApiResult<ExpensePreview>;
    try{response=await client.preview(comment.draft,csrf);}catch{response={state:'error',code:'unavailable'};}
    pending.current=false;if(!mounted.current)return;navigationBlocked.current=false;notify.current?.(false);setPreviewing(false);
    if(response.state==='ok')setComments(values=>values.map(value=>value.id===id?{...value,preview:response.value}:value));else if(response.state==='error')failure(response.code);
  }
  async function addComment(id:number){
    const comment=comments.find(value=>value.id===id);if(!comment?.preview||comment.preview.blockedReason==='writes_unavailable'||pending.current||navigationBlocked.current||authRequired)return;
    beginMutation();let response:ApiResult<ExpenseOutcome>;
    try{response=await client.comment({...comment.draft,expectedVersion:comment.preview.expectedVersion},csrf);}catch{response={state:'uncertain'};}
    if(!mounted.current){endMutation();return;}
    if(response.state==='ok'&&response.value.comment==='saved'&&response.value.expense==='unchanged'){
      setComments(values=>values.filter(value=>value.id!==id));setFeedback({tone:'success',text:'Comment added. Expense unchanged.'});
    }else{
      const unknown=response.state==='uncertain'||response.state==='ok'&&(response.value.comment==='unknown'||response.value.expense==='unknown');
      setComments(values=>values.map(value=>value.id===id?{...value,status:unknown?'unknown':'failed',preview:null}:value));
      if(response.state==='error')failure(response.code);else setFeedback({tone:'warning',text:unknown?'The comment result could not be confirmed. Inspect the cell comments before another request.':'Comment was not added. Expense unchanged.'});
    }
    setSaveCue(null);endMutation();
  }
  return {saveCue,clearSaveCue:()=>setSaveCue(null),review,previewing,saving,feedback,dismissFeedback:()=>setFeedback(null),unknownExpense:unknownExpense>0,showUnknown:unknownExpense>0&&unknownExpense!==dismissedUnknown,dismissUnknown:()=>setDismissedUnknown(unknownExpense),authRequired,comments,submit,back,confirm:()=>{if(review)void writeEntry(review);},reviewComment,addComment};
}
