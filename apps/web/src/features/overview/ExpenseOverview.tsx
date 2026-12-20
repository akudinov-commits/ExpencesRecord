import { expenseMessage } from '../expenses/messages.js';
import { useEffect, useState } from 'react';
import { readOverview } from '../../api/expense-overview.js';
import type { OverviewResult } from '../../api/expense-overview.js';
import type { ApiResult } from '../../api/expenses.js';
import { ExpenseDateField } from '../expenses/ExpenseDateField.js';
import { localDate } from '../expenses/draft.js';
import { CheckboxDropdown } from '../../ui/CheckboxDropdown.js';
import { CategoryIcon } from '../../ui/pickers.js';
import { Button, Notice, Status } from '../../ui/components.js';
import { useOverviewCategorySelection } from './categorySelection.js';
import { ExpenseOverviewGrid } from './ExpenseOverviewGrid.js';
import './ExpenseOverview.css';
export function ExpenseOverview({ active, favoriteIds, now, readMonth = readOverview, disabled = false, onAdd }: { active:boolean; favoriteIds:string[]; now:()=>Date; readMonth?: (month:string)=>Promise<ApiResult<OverviewResult>>; disabled?:boolean; onAdd:(target:{date:string;categoryId:string})=>void }) {
 const [clock, setClock] = useState(now); const [date, setDate] = useState(() => localDate(now())); const [revision, setRevision] = useState(0);
 const [state, setState] = useState<ApiResult<OverviewResult> | null>(null); const month = date.slice(0, 7);
 const categories = state?.state === 'ok' && state.value.month === month ? state.value.categories : [];
 const selection = useOverviewCategorySelection(favoriteIds, categories);
 useEffect(() => { if (!active) return; let live = true; setState(null); void readMonth(month).then(result => { if (live) setState(result); }).catch(() => { if (live) setState({ state: 'error', code: 'unavailable' }); }); return () => { live = false; }; }, [active, month, revision, readMonth]);
 useEffect(() => { if (!active) return; const refresh = () => { setClock(now()); setRevision(value => value + 1); }; const visibility = () => { if (document.visibilityState === 'visible') refresh(); }; window.addEventListener('focus', refresh); document.addEventListener('visibilitychange', visibility); return () => { window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', visibility); }; }, [active, now]);
 if (!active) return null;
 return <section className="expense-overview"><h2>Month view</h2><ExpenseDateField id="overview-date" date={date} clock={clock} disabled={disabled} onChange={value => { if (/^\d{4}-\d{2}-\d{2}$/.test(value) && Number(value.slice(0, 4)) >= 1900) { const parsed = new Date(value + 'T00:00:00Z'); if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value) setDate(value); } }} onToday={() => { const current = now(); setClock(current); setDate(localDate(current)); }}/>
 {state === null ? <Status busy>Loading month view…</Status> : state.state !== 'ok' || state.value.month !== month ? <><Notice tone="error">{state.state === 'error' ? expenseMessage(state.code) : 'Month view is unavailable.'}{state.state === 'error' && (state.code === 'unauthenticated' || state.code === 'access_denied') && <> <a href="/api/auth/login">Sign in again</a></>}</Notice><Button variant="secondary" onClick={() => setRevision(value => value + 1)}>Retry</Button></> : <>{state.value.commentsStatus === 'unavailable' && <Notice tone="warning" occurrence={state.value}>Comments are unavailable for this month.</Notice>}<CheckboxDropdown label="Categories" options={categories.map(category => ({ value: category.id, label: category.label, icon: <CategoryIcon value={category.id}/> }))} selected={selection.selectedIds} onChange={selection.setSelectedIds} disabled={disabled}/>{selection.selectedIds.length === 0 ? <p>Select categories to view expenses.</p> : <ExpenseOverviewGrid result={state.value} selectedIds={selection.selectedIds} today={localDate(clock)} date={date} disabled={disabled} onAdd={onAdd}/>}</>}
 </section>;
}
