import { CategoryPicker } from '../../ui/pickers.js';
import { displayAmount } from '../../ui/displayAmount.js';
import type {ExpenseContext} from '../../api/expenses.js';
import {Field,Notice} from '../../ui/components.js';
export function DeductionField({context,primary,value,onChange,disabled=false,locked=false}:{context:ExpenseContext|null;primary:string;value:string;onChange:(value:string)=>void;disabled?:boolean;locked?:boolean}) {
 const selected=context?.categories.find(category=>category.id===value),recorded=selected?.recordedExpense;
 return <div className="u-stack"><Field id="deduct-category" label="Deduct category (optional)">{control=><CategoryPicker {...control} value={value} disabled={disabled||locked||!context||!primary} onValueChange={onChange} options={[{value:'',label:'None'},...(primary ? context?.categories.filter(category=>category.id!==primary).map(category=>({value:category.id,label:category.label})) ?? [] : [])]} />}</Field>
 {locked&&<p className="u-help">Use Edit to change this existing deduction.</p>}
 {value&&<>{!context||!recorded||recorded.status==='unavailable'||recorded.status==='recorded'&&recorded.amount===null?<Notice>{!context?'Loading amount…':'Amount unavailable.'}</Notice>:<p className="u-help">{recorded.status==='recorded'&&recorded.amount!==null?`Already recorded: ${displayAmount(recorded.amount)} ${recorded.currency} on this date.`:'No expense recorded yet.'}</p>}<p className="u-help">Deducts this category’s whole daily total; later changes update automatically. The total can become negative.</p></>}
 </div>;
}
