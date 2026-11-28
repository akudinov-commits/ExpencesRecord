import type { RecordedExpense } from '../../api/expenses.js';
import {Button} from '../../ui/components.js';
export function RecordedExpenseNote({value,date,onEdit,disabled=false}:{value:RecordedExpense|undefined;date:string;onEdit?:()=>void;disabled?:boolean}) {
  if (!value || value.date!==date || value.status==='unavailable') return <p className="u-help expense-recorded">Recorded amount unavailable.</p>;
  if (value.status!=='recorded') return null;
  const text=value.amount===null?'Already recorded: total unavailable':`Already recorded: ${new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:6}).format(value.amount)} ${value.currency}`;
  const action=onEdit&&<Button variant="quiet" disabled={disabled} aria-label="Edit recorded expense" onClick={onEdit}>Edit</Button>;
  if (!value.formula) return <div className="expense-recorded-row"><p className="u-help expense-recorded">{text}</p>{action}</div>;
  return <div className="expense-recorded-row"><details className="expense-recorded"><summary><span>{text}</span> <span>Formula</span></summary><p>{value.formula}</p></details>{action}</div>;
}
