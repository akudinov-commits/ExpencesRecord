import {useEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import type {EditPreview} from '../../api/expense-edit.js';
import {Button,Card} from '../../ui/components.js';
export function EditReview({value,busy,onBack,onSave,identity}:{value:EditPreview;busy:boolean;onBack:()=>void;onSave:()=>void;identity:ReactNode}) {
 const heading=useRef<HTMLHeadingElement>(null);useEffect(()=>{heading.current?.focus();},[]);const current=value.snapshot.currentCell;
 return <><Button variant="quiet" disabled={busy} onClick={onBack}><span aria-hidden="true">←</span>Back</Button><h2 ref={heading} tabIndex={-1}>Review changes</h2>{identity}
  <Card className="edit-review-summary"><h3>{value.proposedFormula===current.formula?'Cell unchanged':'Replace selected contents'}</h3><p className="expense-plain-text">{value.proposedFormula??String(current.scalarValue??'Unchanged')}</p></Card>
  <details className="expense-formulas"><summary>Original content</summary><p>{current.formula??String(current.scalarValue??'Empty')}</p></details>
  <section className="u-stack"><h3>{value.commentAction==='create'?'New comment':'Latest comment'}</h3><p className="u-help">Current</p><p className="expense-plain-text">{value.snapshot.comment.text??'No existing comment'}</p><p className="u-help">{value.commentAction==='unchanged'?'Unchanged':'Replace with'}</p><p className="expense-plain-text">{value.proposedComment??'No comment'}</p></section>
  <p className="u-help">This replaces only the selected cell and, when changed, its latest comment. Earlier comments stay unchanged.</p>{!value.hasChanges&&<p role="status">No changes to save.</p>}<Button loading={busy} disabled={!value.canSave} onClick={onSave}>Save changes</Button></>;
}
