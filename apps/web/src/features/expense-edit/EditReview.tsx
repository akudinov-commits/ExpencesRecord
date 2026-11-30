import {Status} from '../../ui/components.js';
import {useEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import type {EditCommand,EditPreview} from '../../api/expense-edit.js';
import {Button,Card} from '../../ui/components.js';
export function EditReview({value,command,busy,onBack,onSave,identity}:{value:EditPreview;command?:EditCommand;busy:boolean;onBack:()=>void;onSave:()=>void;identity:ReactNode}) {
 const heading=useRef<HTMLHeadingElement>(null);useEffect(()=>{heading.current?.focus();},[]);const current=value.snapshot.currentCell;
 return <><Button variant="quiet" disabled={busy} onClick={onBack}><span aria-hidden="true">←</span>Back</Button><h2 ref={heading} tabIndex={-1}>Review changes</h2>{identity}
  <Card className="edit-review-summary"><h3>{value.proposedFormula===current.formula?'Cell unchanged':'Replace selected contents'}</h3><p className="expense-plain-text">{value.proposedFormula??String(current.scalarValue??'Unchanged')}</p></Card>
  {value.deduction&&<section className="u-stack"><h3>{command?.deduction?.mode==='remove'?'Remove deduction':command?.deduction?.mode==='set'&&value.snapshot.deduction?.state==='linked'?'Change deduction to':command?.deduction?.mode==='set'?'Deduct':'Preserve deduction'} {value.deduction.label}</h3><p>{value.deduction.observation.status==='recorded'?`${new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:6}).format(value.deduction.observation.amount)} ${value.deduction.currency} currently recorded`:value.deduction.observation.status==='empty'?'No expense recorded yet.':'Amount unavailable.'}</p><p className="u-help">The whole daily total changes with later entries.</p></section>}
  <details className="expense-formulas"><summary>Original content</summary><p>{current.formula??String(current.scalarValue??'Empty')}</p></details>
  <section className="u-stack"><h3>{value.commentAction==='create'?'New comment':'Latest comment'}</h3><p className="u-help">Current</p><p className="expense-plain-text">{value.snapshot.comment.text??'No existing comment'}</p><p className="u-help">{value.commentAction==='unchanged'?'Unchanged':'Replace with'}</p><p className="expense-plain-text">{value.proposedComment??'No comment'}</p></section>
  <p className="u-help">This replaces only the selected cell and, when changed, its latest comment. Earlier comments stay unchanged.</p>{!value.hasChanges&&<Status>No changes to save.</Status>}<Button loading={busy} disabled={!value.canSave} onClick={onSave}>Save changes</Button></>;
}
