import type {EditClient} from '../../api/expense-edit.js';
import {useEffect,useRef} from 'react';
import {Button,Field,IconButton,Notice,Select,Status,TextArea,TextInput} from '../../ui/components.js';
import {localDate,selectedDateLabel} from '../expenses/draft.js';
import {editMessage,useExpenseEdit} from './useExpenseEdit.js';
import {EditReview} from './EditReview.js';
export interface ExpenseEditProps {client:EditClient;target:{date:string;categoryId:string};csrfToken:string;now:Date;onClose:(saved:boolean)=>void;onBusyChange?:(busy:boolean)=>void}
export function ExpenseEdit({client,target,csrfToken,now,onClose,onBusyChange}:ExpenseEditProps){
 const flow=useExpenseEdit(client,target,csrfToken,onBusyChange),{snapshot,draft,busy}=flow;
 const heading=useRef<HTMLHeadingElement>(null);useEffect(()=>{if(snapshot&&!flow.review)heading.current?.focus();},[snapshot,flow.review]);
 const close=()=>onClose(flow.saved.current),cancel=()=>{if(flow.cancel())close();};
 const auth=flow.error?.code==='unauthenticated'||flow.error?.code==='access_denied';
 const failure=flow.error&&<Notice tone="error">{editMessage(flow.error.code,flow.error.reason)}</Notice>;
 if(!snapshot||!draft)return <section className="expense-content" aria-label="Edit loading"><Button variant="quiet" disabled={busy} onClick={close}>Cancel</Button>{busy?<Status busy>Loading current cell…</Status>:failure}{auth?<a className="primary-action" href="/api/auth/login">Sign in again</a>:!busy&&flow.error?.code!=='empty_target'&&<Button onClick={()=>{void flow.load();}}>Load current cell</Button>}</section>;
 const identity=<><span className={`u-date ${target.date<localDate(now)?'u-date--past':''}`}>{selectedDateLabel(target.date,now)}</span><h3>{snapshot.categoryLabel}</h3><p className="u-help">Current total: {snapshot.currentCell.calculatedTotal===null?'No numeric total available':`${new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:6}).format(snapshot.currentCell.calculatedTotal)} ${snapshot.storageCurrency}`}</p></>;
 if(flow.unknown)return <section className="expense-content"><h2>Save not confirmed</h2>{identity}<Notice tone="warning">We could not confirm every change was saved. Check the cell in your spreadsheet before trying again. Do not repeat the save automatically.</Notice>{failure}{auth&&<a className="primary-action" href="/api/auth/login">Sign in again</a>}<Button disabled={busy||auth} onClick={()=>{void flow.load(true);}}>Load current cell</Button><Button variant="quiet" disabled={busy} onClick={close}>Back to entry</Button></section>;
 if(flow.outcome){
  const result=flow.outcome,partial=result.expense==='saved'&&result.comment==='failed',failed=result.expense==='not_saved'||result.comment==='failed';
  return <section className="expense-content"><h2>Edit result</h2>{identity}
   <Notice tone={failed?'warning':'success'}>{partial?'Expense saved; comment not saved.':failed?'Changes were not saved. Load the current cell before trying again.':result.expense==='unchanged'&&result.comment==='not_requested'?'No changes to save.':'Changes saved.'}</Notice>
   {result.code==='calculation_error'&&<Notice tone="warning">The expense was saved, but Google reported a calculation error. Inspect the formula in your spreadsheet.</Notice>}
   {result.code==='post_save_check_unavailable'&&<Notice tone="warning">The expense was saved, but its calculated result could not be checked. Inspect your spreadsheet.</Notice>}
   {failure}{auth&&<a className="primary-action" href="/api/auth/login">Sign in again</a>}
   {partial&&<Button disabled={busy||auth} onClick={()=>{void flow.load(true,true);}}>Review comment only</Button>}
   {failed&&!partial&&<Button disabled={busy||auth} onClick={()=>{void flow.load(true,flow.commentOnly||result.expense==='unchanged');}}>Load current cell</Button>}
   <Button variant="quiet" disabled={busy} onClick={close}>Back to entry</Button></section>;
 }
 return <section className="expense-content" aria-label="Expense editing">{flow.review?<EditReview value={flow.review.preview} busy={busy} onBack={flow.back} onSave={()=>{void flow.save();}} identity={identity}/>:<><Button variant="quiet" disabled={busy} onClick={cancel}>Cancel</Button><h2 ref={heading} tabIndex={-1}>Edit expense</h2>{identity}{failure}{auth&&<a className="primary-action" href="/api/auth/login">Sign in again</a>}{flow.conflict&&<Button disabled={busy} onClick={()=>{void flow.load(true,flow.commentOnly);}}>Load current cell</Button>}
  {flow.discard&&<Notice tone="warning"><p>Discard your changes?</p><div className="u-actions"><Button variant="quiet" onClick={close}>Discard changes</Button><Button variant="quiet" onClick={flow.keep}>Keep editing</Button></div></Notice>}
  <form className="expense-form" onSubmit={event=>{event.preventDefault();void flow.preview();}}><fieldset className="expense-fields" disabled={busy||flow.conflict||auth}>
    {flow.commentOnly?<Notice>The expense is saved. Only your comment will be reviewed.</Notice>:draft.mode==='custom'?<Field id="edit-formula" label="Formula" help="Keep currency references. Use arithmetic, SUM or ROUND; unsupported syntax must be edited in Sheets.">{control=><TextArea {...control} className="edit-formula-input" rows={4} value={draft.formula} onChange={event=>flow.edit({formula:event.target.value})}/>}</Field>:<>
      {draft.rows.map((row,index)=><div key={index} className="edit-amount-group"><div className="expense-amount-row"><Field id={`edit-amount-${index}`} label={`Amount ${index+1}`}>{control=><TextInput {...control} inputMode="decimal" autoComplete="off" value={row.amount} onChange={event=>flow.edit({rows:draft.rows.map((r,i)=>i===index?{...r,amount:event.target.value}:r)})}/>}</Field><Field id={`edit-currency-${index}`} label={`Currency ${index+1}`}>{control=><Select {...control} value={row.currency} onChange={event=>flow.edit({rows:draft.rows.map((r,i)=>i===index?{...r,currency:event.target.value}:r)})}>{snapshot.currencies.map(currency=><option key={currency}>{currency}</option>)}</Select>}</Field></div><IconButton label={`Remove amount ${index+1}`} disabled={draft.rows.length===1} onClick={()=>flow.edit({rows:draft.rows.filter((_row,i)=>i!==index)})}>Remove</IconButton></div>)}
      <div className="u-actions"><Button variant="quiet" disabled={draft.rows.length>=20} onClick={()=>flow.edit({rows:[...draft.rows,{amount:'0',currency:draft.rows.at(-1)?.currency??snapshot.storageCurrency}]})}><span aria-hidden="true">+</span>Add amount</Button><Button variant="quiet" onClick={()=>{void flow.preview(true);}}>Edit formula</Button></div></>}
    <details className="expense-formulas"><summary>Original formula</summary><p>{snapshot.currentCell.formula??String(snapshot.currentCell.scalarValue??'Empty')}</p></details>
    <Field id="edit-comment" label={snapshot.comment.state==='none'?'Comment (optional)':'Latest comment'} help={snapshot.comment.state==='none'?'No comment yet.':'Earlier comments stay unchanged.'}>{control=><TextArea {...control} rows={3} disabled={snapshot.comment.state==='readonly'} value={draft.comment} onChange={event=>flow.edit({comment:event.target.value})}/>}</Field>
    {snapshot.comment.state==='readonly'&&<Notice>This latest comment cannot be edited here.</Notice>}{!snapshot.canEdit&&<Notice tone="warning">Editing is currently disabled or unavailable.</Notice>}<Button type="submit" loading={busy} disabled={!snapshot.canEdit||flow.conflict||auth}>Review changes</Button>
  </fieldset></form></>}</section>;
}
