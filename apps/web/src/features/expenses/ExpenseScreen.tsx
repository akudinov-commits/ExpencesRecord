import { ExpenseOverview } from '../overview/ExpenseOverview.js';
import type { OverviewResult } from '../../api/expense-overview.js';
import type { ApiResult } from '../../api/expenses.js';
import { CategoryPicker, CurrencyPicker } from '../../ui/pickers.js';
import { displayAmount } from '../../ui/displayAmount.js';
import { AmountInput } from '../../ui/AmountInput.js';
import { Statistics } from '../statistics/Statistics.js';
import { About } from '../about/About.js';
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Ref, RefObject } from 'react';
import type { ExpenseClient } from '../../api/expenses.js';
import type { AppearanceSetting } from '../options/appearance.js';
import { browserAppearanceSetting } from '../options/appearance.js';
import { browserPreferences, defaults, isPhone } from '../options/preferenceStorage.js';
import type { Preferences } from '../options/preferenceStorage.js';
import { ExpensePreferences } from '../options/ExpensePreferences.js';
import type { Appearance } from '../options/appearance.js';
import { Button, Card, Field, FloatingSaveFeedback, IconButton, Notice, RadioGroup, Status, TextArea } from '../../ui/components.js';
import { inputTotal, localDate, monthLabel, systemNow, useExpenseDraft } from './draft.js';
import { ExpenseReview } from './ExpenseReview.js';
import { expenseMessage } from './messages.js';
import { useExpenseRegistration } from './registration.js';
import { RecordedExpenseNote } from './RecordedExpenseNote.js';
import { DeductionField } from './DeductionField.js';
import { ExpenseDateField } from './ExpenseDateField.js';
import { CommentRecovery } from './CommentRecovery.js';
import { ExpenseEdit } from '../expense-edit/ExpenseEdit.js';
import type { EditNavigation } from '../expense-edit/ExpenseEdit.js';
import { createEditClient } from '../../api/expense-edit.js';
import type { EditClient } from '../../api/expense-edit.js';
const defaultEditClient=createEditClient();
function ordered<T>(items: T[], favorites: string[], id: (item: T) => string): T[] {
  const rank = new Map(favorites.map((value, index) => [value, index]));
  return [...items].sort((a, b) => (rank.get(id(a)) ?? favorites.length) - (rank.get(id(b)) ?? favorites.length));
}
export interface ExpenseNavigation { home: () => void; settings: () => void; statistics: () => void; about: () => void; overview: () => void }
export interface ExpenseScreenProps { client: ExpenseClient; overviewReader?: (month: string) => Promise<ApiResult<OverviewResult>>; editClient?:EditClient; csrfToken: string; now?: () => Date; appearanceSetting?: AppearanceSetting; onBusyChange?: (busy:boolean)=>void; externalBlocked?:RefObject<boolean>; logoutPending?:RefObject<boolean>; locked?:boolean; onHomeCurrentChange?:(current:boolean)=>void; ref?:Ref<ExpenseNavigation> }
export function ExpenseScreen({client,overviewReader,editClient=defaultEditClient,csrfToken,now=systemNow,appearanceSetting,onBusyChange,externalBlocked,logoutPending,locked=false,onHomeCurrentChange,ref}: ExpenseScreenProps) {
  const [phone] = useState(() => isPhone(navigator.userAgent));
  const [preferenceStorage] = useState(() => phone ? browserPreferences() : null);
  const [preferences, setPreferences] = useState(() => preferenceStorage?.read() ?? defaults());
  const [temporaryPreferences, setTemporaryPreferences] = useState(false);
  function savePreferences(value: Preferences) {
    setPreferences(value);
    setTemporaryPreferences(!preferenceStorage?.save(value));
  }
  const mutationBlocked=useRef(false);const blocked=useMemo(()=>({get current(){return mutationBlocked.current||!!logoutPending?.current;},set current(value:boolean){mutationBlocked.current=value;}}),[logoutPending]);const localNavigationBlocked=useRef(false);const navigationBlocked=externalBlocked??localNavigationBlocked;const draft = useExpenseDraft(client, now, blocked, phone ? preferences : null);
  const workflow = useExpenseRegistration(client, csrfToken, draft, blocked, onBusyChange, navigationBlocked,
    phone ? (currency, category) => savePreferences({ ...preferences, lastUsed: currency, lastUsedCategory: category }) : undefined);
  const {saving,previewing}=workflow;const [options,setOptions]=useState(false);
  const [statistics,setStatistics]=useState(false);
  const [about,setAbout]=useState(false);
  const [overview,setOverview]=useState(false); const [overviewMounted,setOverviewMounted]=useState(false); const overviewContainer=useRef<HTMLDivElement>(null); const [handoff,setHandoff]=useState<{date:string;categoryId:string}|null>(null); const [editNotice,setEditNotice]=useState(false); const handoffRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(handoff)handoffRef.current?.focus();},[handoff]);
  useEffect(()=>{ if(overview) { const heading=overviewContainer.current?.querySelector('h2'); if(heading){heading.tabIndex=-1;heading.focus();} } },[overview]);
  const underlying=useRef<HTMLDivElement>(null); const wasAbout=useRef(false);
  useEffect(()=>{if(!about&&wasAbout.current){const heading=underlying.current?.querySelector<HTMLElement>('section:not([hidden]) h2'); if(heading){heading.tabIndex=-1;heading.focus();}}wasAbout.current=about;},[about]);
  const [editing,setEditing]=useState<{date:string;categoryId:string}|null>(null);
  const [setting]=useState(()=>appearanceSetting??browserAppearanceSetting());const [appearance,setAppearance]=useState<Appearance>(()=>setting.read());const [temporaryAppearance,setTemporaryAppearance]=useState(false);
  const optionsHeading=useRef<HTMLHeadingElement>(null);const wasOptions=useRef(false);const editContainer=useRef<HTMLDivElement>(null);const editNavigation=useRef<EditNavigation>(null);
  useEffect(()=>{document.documentElement.dataset.theme=appearance;},[appearance]);
  useEffect(()=>{if(options)optionsHeading.current?.focus();else if(wasOptions.current){const heading=editContainer.current?.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus();}else if(!activeReview)document.getElementById('expense-amount')?.focus();}wasOptions.current=options;},[options]);
  const activeReview=workflow.review?.revision===draft.revision.current?workflow.review:null;
  useEffect(()=>{onHomeCurrentChange?.(!about&&!options&&!statistics&&!overview&&!editing&&!activeReview);},[onHomeCurrentChange,about,options,statistics,overview,editing,activeReview]);
  useImperativeHandle(ref,()=>({settings:()=>{if(navigationBlocked.current)return;setOverview(false);setHandoff(null);setEditNotice(false);setAbout(false);setStatistics(false);setOptions(true);},statistics:()=>{if(navigationBlocked.current)return;setOverview(false);setHandoff(null);setEditNotice(false);setAbout(false);setStatistics(true);},about:()=>{if(navigationBlocked.current)return;setOverview(false);setHandoff(null);setEditNotice(false);setAbout(true);},overview:()=>{if(navigationBlocked.current)return;setAbout(false);setOptions(false);setStatistics(false);setEditNotice(false);setOverviewMounted(true);setOverview(true);},home:()=>{if(navigationBlocked.current)return;if(overview){setOverview(false);setHandoff(null);setEditNotice(false);}setAbout(false);if(statistics)setStatistics(false);if(options)setOptions(false);if(editing){editNavigation.current?.home();return;}if(activeReview)workflow.back();}}));
  const wasReview=useRef(false);
  useEffect(()=>{if(!activeReview&&wasReview.current&&!options)document.getElementById('expense-amount')?.focus();wasReview.current=!!activeReview;},[activeReview,options]);
  const category=draft.context?.categories.find(category=>category.id===draft.categoryId);const total=category?.monthlyTotal;
  const contextFailure=draft.result?.state==='error'?draft.result.code:null;
  const unavailable=!!contextFailure;
  const accessExpired=workflow.authRequired||contextFailure==='unauthenticated'||contextFailure==='access_denied';
  const editView=editing&&<div ref={editContainer} hidden={options}><ExpenseEdit ref={editNavigation} client={editClient} target={editing} csrfToken={csrfToken} now={draft.clock} context={draft.context} externalBlocked={navigationBlocked} {...(onBusyChange?{onBusyChange}:{})} onClose={saved=>{setEditing(null);if(saved)draft.refresh();}}/></div>;
  const feedback=<>{workflow.saveCue&&<FloatingSaveFeedback state={workflow.saveCue}/>}{workflow.showUnknown&&<Notice onDismiss={workflow.dismissUnknown} tone="warning">We could not confirm whether the expense was saved. Check your spreadsheet before trying again.</Notice>}
    {workflow.feedback&&<div aria-live="polite"><Notice occurrence={workflow.feedback} onDismiss={workflow.dismissFeedback} tone={workflow.feedback.tone}>{workflow.feedback.text}</Notice></div>}{accessExpired&&<a className="primary-action" href="/api/auth/login">Sign in again</a>}</>;
  const settingsView=options&&<section className="expense-content expense-settings" aria-label="Settings"><Button variant="quiet" disabled={locked} onClick={()=>{if(!blocked.current)setOptions(false);}}><span aria-hidden="true">←</span>Back</Button><h2 ref={optionsHeading} tabIndex={-1}>Settings</h2>
    <RadioGroup label="Appearance" name="appearance" value={appearance} onChange={value=>{if(value==='light'||value==='dark'){setAppearance(value);setTemporaryAppearance(!setting.save(value));}}} options={[{value:'light',label:'Light'},{value:'dark',label:'Dark'}]} />
    {temporaryAppearance?<Notice>This choice is temporary because it could not be saved on this device.</Notice>:<p className="u-help">Remembered on this device.</p>}
    {phone && <ExpensePreferences value={preferences} context={draft.context} temporary={temporaryPreferences}
      onChange={savePreferences} onReset={() => {
        setPreferences(defaults());
        setTemporaryPreferences(!preferenceStorage?.reset());
      }} />}
  </section>;
  const addView=activeReview?<div className="expense-content">{feedback}<ExpenseReview review={activeReview} now={draft.clock} onBack={workflow.back} onConfirm={workflow.confirm} saving={saving||locked} /></div>:<section className="expense-content" aria-label="Expense entry">
    <header className="expense-heading"><h2>Add an expense</h2></header>
    <ExpenseDateField date={draft.date} clock={draft.clock} disabled={saving||locked} onChange={value=>draft.edit('date',value)} onToday={draft.today} />
    {!draft.result?<Status busy>Loading categories and currencies…</Status>:contextFailure?<Notice>{expenseMessage(contextFailure)}</Notice>:null}
    {unavailable&&!accessExpired&&<Button variant="quiet" disabled={saving} onClick={draft.refresh}>Retry loading</Button>}
    {feedback}
    {workflow.comments.map(comment=><CommentRecovery key={comment.id} comment={comment} now={draft.clock} busy={saving||previewing||workflow.authRequired} onReview={()=>{void workflow.reviewComment(comment.id);}} onConfirm={()=>{void workflow.addComment(comment.id);}} />)}
    <form className="expense-form" onSubmit={event=>{event.preventDefault();void workflow.submit();}} noValidate><fieldset className="expense-fields" disabled={saving}>
      <Field occurrence={draft.errors} id="expense-category" label="Category" {...(draft.errors.categoryId?{error:draft.errors.categoryId}:{})}>{control=><CategoryPicker {...control} value={draft.categoryId} disabled={!draft.context} onValueChange={value=>draft.edit('categoryId',value)} options={[{value:'',label:'Choose category'},...ordered(draft.context?.categories??[],preferences.categories,item=>item.id).map(category=>({value:category.id,label:category.label}))]} />}</Field>
      {category&&<RecordedExpenseNote key={`${draft.date}:${category.id}`} date={draft.date} value={category.recordedExpense} disabled={saving||previewing} onEdit={()=>{workflow.clearSaveCue();draft.invalidate();setEditing({date:draft.date,categoryId:category.id});}}/>}
      {category?.deduction?.state==='linked'&&category.recordedExpense?.status==='recorded'&&category.recordedExpense.amount!==null&&category.recordedExpense.amount<0&&<Notice tone="warning">The current total is negative.</Notice>}
      {!draft.result?<Status busy>Loading monthly total…</Status>:contextFailure||category&&total?.status!=='available'?<Status>{`${monthLabel(draft.date)} · Monthly total unavailable`}</Status>:<p className="u-help expense-monthly">{!category?'Choose a category to see its monthly total.':total?.status==='available'?`${monthLabel(draft.date)} · ${displayAmount(total.amount)} ${total.currency} already recorded`:''}</p>}
      <div className="expense-amount-row"><Field occurrence={draft.errors} id="expense-amount" label="Amount" {...(draft.errors.amount?{error:draft.errors.amount}:{})}>{control=><AmountInput {...control} autoComplete="off" value={draft.amount} placeholder="0.00" onChange={value=>draft.edit('amount',value)} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();draft.queue();}}} />}</Field>
        <Field occurrence={draft.errors} id="expense-currency" label="Currency" {...(draft.errors.currency?{error:draft.errors.currency}:{})}>{control=><CurrencyPicker {...control} value={draft.context?.currencies.some(item=>item.code===draft.currency)?draft.currency:''} disabled={!draft.context} onValueChange={value=>draft.edit('currency',value)} options={[{value:'',label:'Choose'},...ordered(draft.context?.currencies??[],preferences.currencies,item=>item.code).map(currency=>({value:currency.code,label:currency.code}))]} />}</Field></div>
      <Button variant="quiet" onClick={draft.queue}><span aria-hidden="true">+</span>Add amount</Button>
      {draft.amounts.length>0&&<Card className="amount-stack"><h3>Amounts in this entry</h3><ul aria-label="Amounts in this entry">{draft.amounts.map((amount,index)=><li key={index}><span>{displayAmount(amount)} {draft.currency}</span><IconButton label={`Remove ${displayAmount(amount)} ${draft.currency}`} onClick={()=>draft.remove(index)}><span aria-hidden="true">×</span></IconButton></li>)}</ul><p>Entry total: {displayAmount(inputTotal(draft.amounts))} {draft.currency}</p></Card>}
      <DeductionField context={draft.context} primary={draft.categoryId} value={category?.deduction?.state==='linked'?category.deduction.categoryId:draft.deductionCategoryId} locked={category?.deduction?.state==='linked'} disabled={category?.deduction?.state!=='none'} onChange={value=>draft.edit('deductionCategoryId',value)}/>
      {category&&category.deduction?.state==='custom'&&<Notice>This formula needs custom formula editing to change its deduction.</Notice>}{category&&!category.deduction&&<Notice>Deduction details are unavailable for this category.</Notice>}
      {draft.errors.deduction&&<Notice occurrence={draft.errors} tone="error">{draft.errors.deduction}</Notice>}
      <Field occurrence={draft.errors} id="expense-comment" label="Comment (optional)" {...(draft.errors.comment?{error:draft.errors.comment}:{})}>{control=><TextArea {...control} rows={2} value={draft.comment} onChange={event=>draft.edit('comment',event.target.value)} />}</Field>
      <Button type="submit" loading={previewing||saving} disabled={!draft.context||workflow.authRequired}>Submit</Button>
      </fieldset>
    </form>
  </section>;
  function openTarget(target:{date:string;categoryId:string}) { if(navigationBlocked.current || blocked.current || locked || saving || previewing) return; if(editing){setEditNotice(true);return;} if(activeReview || draft.amount || draft.amounts.length || draft.comment || draft.deductionCategoryId){setHandoff(target);return;} startTarget(target); }
  function startTarget(target:{date:string;categoryId:string}) { if(!overview || navigationBlocked.current || blocked.current || locked || editing || !/^\d{4}-\d{2}-\d{2}$/.test(target.date) || target.date > localDate(now()) || (handoff && (handoff.date !== target.date || handoff.categoryId !== target.categoryId))) return; workflow.back(); draft.startAt(target); setHandoff(null); setOverview(false); }
  return <fieldset className={overview ? "month-view-active" : undefined} disabled={locked} style={{border:0,padding:0,margin:0,minWidth:0}}>{overviewMounted&&<div ref={overviewContainer} className="month-view-wrapper" hidden={!overview}>{editNotice&&<Notice onDismiss={()=>setEditNotice(false)}>Finish or cancel Edit before starting another expense.</Notice>}{handoff&&<div ref={handoffRef} tabIndex={-1} role="dialog" aria-label="Discard draft?" onKeyDown={event=>{if(event.key==="Escape")setHandoff(null);}}><Notice onDismiss={()=>setHandoff(null)}>Discard the current draft and open this expense?</Notice><Button variant="secondary" onClick={()=>setHandoff(null)}>Keep draft</Button><Button onClick={()=>startTarget(handoff)}>Discard and open</Button></div>}<ExpenseOverview active={overview} favoriteIds={preferences.categories} now={now} {...(overviewReader?{readMonth:overviewReader}:{})} disabled={locked||!!handoff} onAdd={openTarget}/></div>}<div hidden={overview}>{about && <About onBack={()=>setAbout(false)} />}<div ref={underlying} hidden={about}>{statistics && <Statistics onBack={()=>setStatistics(false)} />}<div hidden={statistics}>{settingsView}{editView}{!editing&&!options&&addView}</div></div></div></fieldset>;
}
