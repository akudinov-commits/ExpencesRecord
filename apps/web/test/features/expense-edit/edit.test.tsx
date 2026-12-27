import { choosePicker, waitForPicker } from '../../support/pickers.js';
import {act,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {expect,test,vi} from 'vitest';
import {ExpenseEdit} from '../../../src/features/expense-edit/ExpenseEdit.js';
import {ExpenseScreen} from '../../../src/features/expenses/ExpenseScreen.js';
import {editClient,editPreview,editSnapshot} from '../../support/expense-edit.js';
import {context,deferred,expenseClient,today} from '../../support/expenses.js';
import type {EditResult,EditSnapshot} from '../../../src/api/expense-edit.js';
const target={date:editSnapshot.date,categoryId:editSnapshot.categoryId};
function open(client=editClient()){const close=vi.fn(),busy=vi.fn();const view=render(<ExpenseEdit client={client} target={target} csrfToken="memory-csrf" now={today()} onClose={close} onBusyChange={busy}/>);return {client,close,busy,...view};}
async function changeAmount(value='6'){fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value}});}
async function review(){fireEvent.click(screen.getByRole('button',{name:'Review changes'}));await screen.findByRole('heading',{name:'Review changes'});}
test('fresh fixed-cell snapshot shows weekday, mixed rows and optional first comment',async()=>{
 const f=open();expect(await screen.findByRole('heading',{name:'Edit expense'})).toBeVisible();expect(screen.getByText('Today · Fri, 27 Nov 2026')).toBeVisible();expect(screen.getByLabelText('Amount 1')).toHaveValue('5');expect(screen.getByLabelText('Currency 2')).toHaveAttribute('data-value','AED');expect(screen.getByLabelText('Comment (optional)')).toHaveValue('');expect(screen.getByText('No comment yet.')).toBeVisible();expect(f.client.snapshot).toHaveBeenCalledExactlyOnceWith(target,'memory-csrf');expect(f.client.save).not.toHaveBeenCalled();
});
test('review displays exact formula and comment, and Back retains draft',async()=>{
 const f=open();await changeAmount();fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'First comment'}});await review();expect(screen.getByText(editPreview.proposedFormula!)).toBeVisible();expect(screen.getByText('First comment')).toBeVisible();expect(screen.getByText('No existing comment')).toBeVisible();expect(f.client.save).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Back'}));expect(screen.getByLabelText('Amount 1')).toHaveValue('6');expect(screen.getByLabelText('Comment (optional)')).toHaveValue('First comment');
});
test('latest comment text is editable while older comments remain untouched',async()=>{
 const client=editClient();client.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,comment:{state:'editable',text:'Latest synthetic comment'}}});open(client);expect(await screen.findByLabelText('Latest comment')).toHaveValue('Latest synthetic comment');expect(screen.getByText('Earlier comments stay unchanged.')).toBeVisible();fireEvent.change(screen.getByLabelText('Latest comment'),{target:{value:'Edited latest'}});await review();expect(client.preview.mock.calls[0]![0]).toMatchObject({comment:{mode:'set',text:'Edited latest'}});
});
test('opaque custom source is exact plain text and submitted without frontend parsing',async()=>{
 const client=editClient(),source='=ROUND(SUM(5,10)*F39,2)';client.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,editor:{mode:'custom',source},currentCell:{...editSnapshot.currentCell,formula:source}}});open(client);expect(await screen.findByLabelText('Formula')).toHaveValue(source);fireEvent.change(screen.getByLabelText('Formula'),{target:{value:'=(12+13)*F39-5'}});await review();expect(client.preview.mock.calls[0]![0].replacement).toEqual({mode:'custom',formula:'=(12+13)*F39-5'});
});
test('structured-to-custom uses exact backend proposal and no save',async()=>{
 const f=open();await changeAmount();fireEvent.click(screen.getByRole('button',{name:'Edit formula'}));expect(await screen.findByLabelText('Formula')).toHaveValue(editPreview.proposedFormula!);expect(f.client.preview).toHaveBeenCalledOnce();expect(f.client.save).not.toHaveBeenCalled();
});
test('dirty Cancel asks to discard and Keep editing preserves zero',async()=>{
 const f=open();await changeAmount('0');fireEvent.click(screen.getByRole('button',{name:'Cancel'}));expect(screen.getByText('Discard your changes?')).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Keep editing'}));expect(screen.getByLabelText('Amount 1')).toHaveValue('0');expect(f.close).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Cancel'}));fireEvent.click(screen.getByRole('button',{name:'Discard changes'}));expect(f.close).toHaveBeenCalledWith(false);expect(f.client.save).not.toHaveBeenCalled();
});
test('Save is explicit, locked against double tap and returns known success for refresh',async()=>{
 const f=open(),pending=deferred<Awaited<ReturnType<typeof f.client.save>>>();f.client.save.mockReturnValue(pending.promise);await changeAmount();await review();const save=screen.getByRole('button',{name:'Save changes'});fireEvent.click(save);fireEvent.click(save);expect(f.client.save).toHaveBeenCalledOnce();expect(f.busy).toHaveBeenCalledWith(true);await act(async()=>pending.resolve({state:'ok',value:{expense:'saved',comment:'saved'}}));expect(await screen.findByText('Changes saved.')).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Back to entry'}));expect(f.close).toHaveBeenCalledWith(true);
});
test('unknown save has no direct retry; only inspection and deliberate fresh snapshot',async()=>{
 const f=open();f.client.save.mockResolvedValue({state:'uncertain'});await changeAmount();await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));expect(await screen.findByText(/could not confirm/i)).toBeVisible();expect(screen.queryByRole('button',{name:'Save changes'})).not.toBeInTheDocument();expect(f.client.save).toHaveBeenCalledOnce();fireEvent.click(screen.getByRole('button',{name:'Load current cell'}));await waitFor(()=>expect(f.client.snapshot).toHaveBeenCalledTimes(2));expect(f.client.save).toHaveBeenCalledOnce();
});
test('conflict reload retains draft and binds renewed review to fresh state',async()=>{
 const f=open();await changeAmount('9');f.client.preview.mockResolvedValueOnce({state:'error',code:'cell_changed'});f.client.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,currentCell:{...editSnapshot.currentCell,formula:'=999',calculatedTotal:999},expectedVersion:'w'.repeat(43)}});fireEvent.click(screen.getByRole('button',{name:'Review changes'}));await screen.findByText(/999.00 KZT/);expect(screen.getByLabelText('Amount 1')).toHaveValue('9');fireEvent.click(screen.getByRole('button',{name:'Reapply draft'}));fireEvent.click(screen.getByRole('button',{name:'Review changes'}));await waitFor(()=>expect(f.client.preview).toHaveBeenCalledTimes(2));expect(f.client.preview.mock.calls[1]![0].expectedVersion).toBe('w'.repeat(43));expect(f.client.save).not.toHaveBeenCalled();
});
test.each(['invalid_formula','invalid_comment'])('validation %s explains error and retains input',async code=>{
 const f=open();f.client.preview.mockResolvedValue({state:'error',code,reason:'syntax'});await changeAmount('9');fireEvent.click(screen.getByRole('button',{name:'Review changes'}));expect(await screen.findByRole('alert')).toBeVisible();expect(screen.getByLabelText('Amount 1')).toHaveValue('9');expect(f.client.save).not.toHaveBeenCalled();
});
test('uneditable latest comment is read-only without a create control',async()=>{
 const client=editClient();client.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,comment:{state:'readonly',text:'Other author',reason:'comment_readonly'}}});open(client);expect(await screen.findByLabelText('Latest comment')).toBeDisabled();expect(screen.queryByLabelText('Comment (optional)')).not.toBeInTheDocument();
});
test('late earlier-target snapshot never replaces current target',async()=>{
 const client=editClient(),old=deferred<EditResult<EditSnapshot>>();client.snapshot.mockReturnValueOnce(old.promise).mockResolvedValue({state:'ok',value:{...editSnapshot,date:'2026-11-26'}});const f=open(client);f.rerender(<ExpenseEdit client={client} target={{date:'2026-11-26',categoryId:'groceries'}} csrfToken="csrf" now={today()} onClose={f.close}/>);await screen.findByRole('heading',{name:'Edit expense'});await act(async()=>old.resolve({state:'ok',value:{...editSnapshot,categoryLabel:'STALE'}}));expect(screen.queryByText('STALE')).not.toBeInTheDocument();
});
test('recorded zero exposes Edit while retaining unsaved Add input on Cancel',async()=>{
 const add=expenseClient(),editing=editClient();add.context.mockResolvedValue({state:'ok',value:{...structuredClone(context),categories:context.categories.map((c,i)=>({...c,recordedExpense:i===0?{date:context.date,status:'recorded' as const,amount:0,currency:'KZT',formula:null}:{date:context.date,status:'empty' as const}}))}});render(<ExpenseScreen client={add} editClient={editing} csrfToken="csrf" now={today}/>);await waitForPicker();choosePicker('Category','groceries');fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'123'}});fireEvent.click(screen.getByRole('button',{name:'Edit recorded expense'}));await screen.findByRole('heading',{name:'Edit expense'});fireEvent.click(screen.getByRole('button',{name:'Cancel'}));expect(screen.getByLabelText('Amount')).toHaveValue('123');expect(editing.save).not.toHaveBeenCalled();
});
test('mixed rows can be added/removed without allowing an empty replacement',async()=>{
 const f=open();await screen.findByLabelText('Amount 1');fireEvent.click(screen.getByRole('button',{name:'Add amount'}));expect(screen.getByLabelText('Amount 3')).toHaveValue('0');choosePicker('Currency 3','AED');fireEvent.click(screen.getByRole('button',{name:'Remove amount 2'}));await review();expect(f.client.preview.mock.calls[0]![0].replacement).toEqual({mode:'structured',rows:[{amount:'5',currency:'KZT'},{amount:'0',currency:'AED'}]});
});
test('known expense success with failed comment offers fresh comment-only recovery',async()=>{
 const f=open();f.client.save.mockResolvedValue({state:'ok',value:{expense:'saved',comment:'failed'}});await changeAmount();fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'Retained comment'}});await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));expect(await screen.findByText('Expense saved; comment not saved.')).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Review comment only'}));await waitFor(()=>expect(f.client.snapshot).toHaveBeenCalledTimes(2));fireEvent.click(screen.getByRole('button',{name:'Review changes'}));await waitFor(()=>expect(f.client.preview).toHaveBeenCalledTimes(2));expect(f.client.preview.mock.calls[1]![0]).toMatchObject({replacement:{mode:'unchanged'},comment:{mode:'set',text:'Retained comment'}});
});
test('expired authentication and empty fresh target offer truthful recovery without saves',async()=>{
 const client=editClient();client.snapshot.mockResolvedValue({state:'error',code:'unauthenticated'});const f=open(client);expect(await screen.findByRole('link',{name:'Sign in again'})).toHaveAttribute('href','/api/auth/login');expect(client.save).not.toHaveBeenCalled();f.unmount();
 client.snapshot.mockResolvedValue({state:'error',code:'empty_target'});open(client);expect(await screen.findByText('This cell is now empty. Use Add to record an expense.')).toBeVisible();expect(screen.queryByRole('button',{name:'Review changes'})).not.toBeInTheDocument();
});
test('unknown outcome retains sign-in recovery if the inspection request expires',async()=>{
 const f=open();f.client.save.mockResolvedValue({state:'uncertain'});await changeAmount();await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));await screen.findByText(/could not confirm/i);f.client.snapshot.mockResolvedValue({state:'error',code:'unauthenticated'});fireEvent.click(screen.getByRole('button',{name:'Load current cell'}));expect(await screen.findByRole('link',{name:'Sign in again'})).toHaveAttribute('href','/api/auth/login');expect(f.client.save).toHaveBeenCalledOnce();
});
test('known success refreshes entry context without clearing unsaved Add amounts',async()=>{
 const add=expenseClient(),editing=editClient();add.context.mockResolvedValue({state:'ok',value:{...structuredClone(context),categories:[{...context.categories[0]!,recordedExpense:{date:context.date,status:'recorded',amount:5,currency:'KZT',formula:'=5'}}]}});
 render(<ExpenseScreen client={add} editClient={editing} csrfToken="csrf" now={today}/>);await waitForPicker();choosePicker('Category','groceries');fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'123'}});fireEvent.click(screen.getByRole('button',{name:'Edit recorded expense'}));await changeAmount();await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));await screen.findByText('Changes saved.');fireEvent.click(screen.getByRole('button',{name:'Back to entry'}));await waitFor(()=>expect(add.context).toHaveBeenCalledTimes(2));expect(screen.getByLabelText('Amount')).toHaveValue('123');
});
test('mobile decimal comma is normalized as input formatting while zero remains valid',async()=>{
 const f=open();await changeAmount('6,5');await review();expect(f.client.preview.mock.calls[0]![0].replacement).toMatchObject({mode:'structured',rows:[{amount:'6.5',currency:'KZT'},{amount:'10',currency:'AED'}]});
});
test('formula/comment markup is rendered as plain text without executable elements',async()=>{
 const client=editClient(),source='=<img src=x onerror=alert(1)>',comment='<img src=x onerror=alert(2)>';
 client.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,editor:{mode:'custom',source},currentCell:{...editSnapshot.currentCell,formula:source},comment:{state:'editable',text:comment}}});
 const f=open(client);expect(await screen.findByLabelText('Formula')).toHaveValue(source);expect(screen.getByLabelText('Latest comment')).toHaveValue(comment);expect(f.container.querySelector('img,script')).toBeNull();
});
test('known failed comment-only save keeps the draft for a newly reviewed retry',async()=>{
 const f=open();f.client.save.mockResolvedValue({state:'ok',value:{expense:'unchanged',comment:'failed'}});await screen.findByLabelText('Comment (optional)');fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'Retained failed comment'}});await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));await screen.findByText(/Changes were not saved/);fireEvent.click(screen.getByRole('button',{name:'Load current cell'}));await waitFor(()=>expect(f.client.snapshot).toHaveBeenCalledTimes(2));expect(screen.getByLabelText('Comment (optional)')).toHaveValue('Retained failed comment');expect(f.client.save).toHaveBeenCalledOnce();
});

test('groups structured amount and sends ungrouped decimal text',async()=>{
 const f=open();await changeAmount('1234567.00');expect(screen.getByLabelText('Amount 1')).toHaveValue('1 234 567.00');await review();expect(f.client.preview.mock.calls[0]![0].replacement).toMatchObject({mode:'structured',rows:[{amount:'1234567.00',currency:'KZT'},{amount:'10',currency:'AED'}]});
});

test('stale Edit immediately refreshes current formula while retaining the draft for deliberate review',async()=>{
 const f=open();await changeAmount('9');f.client.snapshot.mockResolvedValueOnce({state:'ok',value:{...editSnapshot,currentCell:{...editSnapshot.currentCell,formula:'=999',calculatedTotal:999},expectedVersion:'w'.repeat(43)}});f.client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'});await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));
 expect(await screen.findByText(/999.00 KZT/)).toBeVisible();expect(screen.getByText(/Latest content: =999/)).toBeVisible();expect(screen.getByLabelText('Amount 1')).toHaveValue('9');expect(f.client.save).toHaveBeenCalledOnce();
});


test('a stale Edit followed by an empty snapshot blocks replacement',async()=>{
 const f=open();await changeAmount('9');f.client.snapshot.mockResolvedValueOnce({state:'error',code:'empty_target'});f.client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'});await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));expect(await screen.findByText('This cell is now empty. Use Add to record an expense.')).toBeVisible();expect(screen.queryByRole('button',{name:'Review changes'})).not.toBeInTheDocument();expect(f.client.save).toHaveBeenCalledOnce();
});

test('refreshed Edit requires a choice and a new review before replacement',async()=>{
 const f=open();await changeAmount('9');f.client.snapshot.mockResolvedValueOnce({state:'ok',value:{...editSnapshot,currentCell:{...editSnapshot.currentCell,formula:'=999',calculatedTotal:999},expectedVersion:'w'.repeat(43)}});f.client.save.mockResolvedValueOnce({state:'error',code:'proposal_changed'});await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));await screen.findByText(/Latest content: =999/);expect(screen.getByRole('button',{name:'Review changes'})).toBeDisabled();expect(screen.getByLabelText('Amount 1')).toHaveValue('9');fireEvent.click(screen.getByRole('button',{name:'Reapply draft'}));await review();expect(f.client.preview.mock.calls.at(-1)![0]).toMatchObject({expectedVersion:'w'.repeat(43),replacement:{mode:'structured',rows:[{amount:'9',currency:'KZT'},{amount:'10',currency:'AED'}]}});expect(f.client.save).toHaveBeenCalledOnce();
});

test('comment-only conflict shows the latest formula and retains comment-only recovery',async()=>{
 const f=open();await changeAmount();fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'Retained'}});f.client.save.mockResolvedValueOnce({state:'ok',value:{expense:'saved',comment:'failed'}}).mockResolvedValueOnce({state:'error',code:'cell_changed'});await review();fireEvent.click(screen.getByRole('button',{name:'Save changes'}));await screen.findByText('Expense saved; comment not saved.');fireEvent.click(screen.getByRole('button',{name:'Review comment only'}));await screen.findByText(/Only your comment will be reviewed/);await review();f.client.snapshot.mockResolvedValueOnce({state:'ok',value:{...editSnapshot,currentCell:{...editSnapshot.currentCell,formula:'=888',calculatedTotal:888},expectedVersion:'w'.repeat(43)}});fireEvent.click(screen.getByRole('button',{name:'Save changes'}));expect(await screen.findByText(/Latest content: =888/)).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Reapply draft'}));await review();expect(f.client.preview.mock.calls.at(-1)![0]).toMatchObject({expectedVersion:'w'.repeat(43),replacement:{mode:'unchanged'},comment:{mode:'set',text:'Retained'}});
});

test('precise Edit retains input and payload, rounds current total and preserves exact formula', async () => {
 const client=editClient(); const source='=(123.456789)+(10*F39)';
 client.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,currentCell:{...editSnapshot.currentCell,formula:source,calculatedTotal:123.456789}}});
 open(client); expect(await screen.findByText('Current total: 123.46 KZT')).toBeVisible();
 fireEvent.click(screen.getByText('Original formula')); expect(screen.getByText(source)).toBeVisible();
 await changeAmount('1234567.891234'); expect(screen.getByLabelText('Amount 1')).toHaveValue('1 234 567.891234');
 await review(); expect(client.preview.mock.calls[0]![0].replacement).toMatchObject({mode:'structured',rows:[{amount:'1234567.891234',currency:'KZT'},{amount:'10',currency:'AED'}]});
 fireEvent.click(screen.getByRole('button',{name:'Save changes'})); await waitFor(()=>expect(client.save).toHaveBeenCalled());
 expect(client.save.mock.calls[0]![0].replacement).toMatchObject({mode:'structured',rows:[{amount:'1234567.891234',currency:'KZT'},{amount:'10',currency:'AED'}]});
});

test('floating feedback appears only during Edit save and confirms success', async () => {
  const f = open();
  const pending = deferred<Awaited<ReturnType<typeof f.client.save>>>();
  f.client.save.mockReturnValue(pending.promise);
  await changeAmount();
  await review();
  expect(screen.queryByRole('status', { name: 'Saving…' })).not.toBeInTheDocument();
  const button = screen.getByRole('button', { name: 'Save changes' });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(f.client.save).toHaveBeenCalledOnce();
  expect(screen.getByRole('status', { name: 'Saving…' })).toBeVisible();
  await act(async () => pending.resolve({ state: 'ok', value: { expense: 'saved', comment: 'saved' } }));
  expect(screen.getByRole('status', { name: 'Changes saved.' })).toBeVisible();
});

test.each([
  { state: 'uncertain' as const },
  { state: 'ok' as const, value: { expense: 'saved' as const, comment: 'failed' as const } },
  { state: 'ok' as const, value: { expense: 'unchanged' as const, comment: 'not_requested' as const } },
  { state: 'ok' as const, value: { expense: 'saved' as const, comment: 'not_requested' as const, code: 'calculation_error' } },
])('Edit does not show a success check for incomplete or no-op outcomes', async (result) => {
  const f = open();
  f.client.save.mockResolvedValue(result);
  await changeAmount();
  await review();
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(screen.queryByRole('status', { name: 'Saving…' })).not.toBeInTheDocument());
  expect(screen.queryByRole('status', { name: 'Changes saved.' })).not.toBeInTheDocument();
});
