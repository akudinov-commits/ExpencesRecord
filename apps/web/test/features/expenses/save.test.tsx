import { choosePicker, waitForPicker } from '../../support/pickers.js';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import App from '../../../src/app/App.js';
import { ExpenseScreen } from '../../../src/features/expenses/ExpenseScreen.js';
import { context, deferred, expenseClient, preview, today } from '../../support/expenses.js';
import type { ApiResult, ExpenseOutcome, ExpensePreview } from '../../../src/api/expenses.js';
async function fill(values=['5'],comment='Receipt'){
 await waitForPicker();choosePicker('Category','groceries');choosePicker('Currency','AED');
 for(const value of values){fireEvent.change(screen.getByLabelText('Amount'),{target:{value}});fireEvent.click(screen.getByRole('button',{name:'Add amount'}));}
 fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:comment}});fireEvent.click(screen.getByRole('button',{name:'Submit'}));
}
function open(client=expenseClient()) { const view=render(<ExpenseScreen client={client} csrfToken="memory-csrf" now={today} />);return {client,...view}; }
test('a single empty-cell Submit waits for preview then saves once without showing confirmation',async()=>{
 const client=expenseClient();const pending=deferred<ApiResult<ExpensePreview>>();client.preview.mockReturnValueOnce(pending.promise);open(client);await fill();expect(client.save).not.toHaveBeenCalled();
 await act(async()=>{pending.resolve({state:'ok',value:preview});});
 await waitFor(()=>expect(client.save).toHaveBeenCalledExactlyOnceWith({date:'2026-11-27',amounts:['5'],categoryId:'groceries',currency:'AED',comment:'Receipt',expectedVersion:preview.expectedVersion},'memory-csrf'));
 expect(screen.queryByRole('button',{name:'Confirm amounts'})).not.toBeInTheDocument();expect(await screen.findByRole('status',{name:'Expense saved.'})).toBeVisible();
 expect(screen.getByLabelText('Amount')).toHaveValue('');expect(screen.getByLabelText('Comment (optional)')).toHaveValue('');expect(screen.getByLabelText('Category')).toHaveAttribute('data-value','groceries');expect(screen.getByLabelText('Currency')).toHaveAttribute('data-value','AED');
});
test('reviewed stack confirms the displayed flags once and disables Back and Sign out while saving',async()=>{
 const client=expenseClient();client.preview.mockResolvedValue({state:'ok',value:{...preview,currentCell:{...preview.currentCell,hasData:true,calculatedTotal:0},warnings:['existing_data','possible_duplicate','duplicate_check_inconclusive']}});
 const pending=deferred<ApiResult<ExpenseOutcome>>();client.save.mockReturnValueOnce(pending.promise);
 render(<App client={{session:async()=>({state:'allowed',csrfToken:'memory-csrf'}),logout:async()=> 'signed-out'}} expenseClient={client} />);await fill(['5','10']);
 const confirm=await screen.findByRole('button',{name:'Confirm amounts'});fireEvent.click(confirm);fireEvent.click(confirm);
 expect(client.save).toHaveBeenCalledOnce();expect(client.save.mock.calls[0]![0]).toMatchObject({amounts:['5','10'],expectedVersion:preview.expectedVersion,acknowledgeExistingData:true,acknowledgePossibleDuplicate:true,acknowledgeInconclusive:true});
 expect(screen.getByRole('button',{name:'Back'})).toBeDisabled();expect(screen.getByRole('button',{name:'Options'})).toBeDisabled();
 await act(async()=>{pending.resolve({state:'ok',value:{expense:'saved',comment:'saved'}});});expect(await screen.findByRole('status',{name:'Expense saved. Comment added.'})).toBeVisible();
});
test('single existing populated zero still needs an explicit confirmation',async()=>{
 const client=expenseClient();client.preview.mockResolvedValue({state:'ok',value:{...preview,currentCell:{...preview.currentCell,hasData:true,calculatedTotal:0},warnings:['existing_data']}});open(client);await fill();
 expect(await screen.findByRole('button',{name:'Confirm amounts'})).toBeVisible();expect(client.save).not.toHaveBeenCalled();
});
test('blocked preview cannot dispatch even a direct single expense',async()=>{
 const client=expenseClient();client.preview.mockResolvedValue({state:'ok',value:{...preview,canSave:false,blockedReason:'writes_unavailable'}});open(client);await fill();
 expect(await screen.findByRole('button',{name:'Confirm amounts'})).toBeDisabled();expect(client.save).not.toHaveBeenCalled();
});
test('unknown expense outcome keeps the draft, never replays, and forces explicit review even when the next cell appears empty',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'uncertain'});open(client);await fill();
 expect(await screen.findByText(/could not confirm whether the expense was saved/i)).toBeVisible();expect(screen.getByRole('button',{name:'Remove 5.00 AED'})).toBeVisible();expect(screen.getByLabelText('Comment (optional)')).toHaveValue('Receipt');
 act(()=>{fireEvent.focus(window);});await waitFor(()=>expect(client.context).toHaveBeenCalledTimes(2));expect(client.save).toHaveBeenCalledOnce();
 fireEvent.click(screen.getByRole('button',{name:'Submit'}));expect(await screen.findByRole('button',{name:'Confirm amounts'})).toBeVisible();expect(client.save).toHaveBeenCalledOnce();expect(screen.getByText(/could not confirm whether the expense was saved/i)).toBeVisible();
});
test('a cell_changed response preserves input and requires a new explicit review/version',async()=>{
 const client=expenseClient();client.preview.mockResolvedValueOnce({state:'ok',value:{...preview,currentCell:{...preview.currentCell,hasData:true},warnings:['existing_data']}}).mockResolvedValue({state:'ok',value:{...preview,expectedVersion:'y'.repeat(43)}});
 client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'});open(client);await fill();fireEvent.click(await screen.findByRole('button',{name:'Confirm amounts'}));
 expect(await screen.findByText('This cell is empty.')).toBeVisible();expect(client.preview).toHaveBeenCalledTimes(2);expect(screen.getByText('Receipt')).toBeVisible();expect(client.save).toHaveBeenCalledOnce();fireEvent.click(screen.getByRole('button',{name:'Confirm amounts'}));
 await waitFor(()=>expect(client.save).toHaveBeenCalledTimes(2));expect(client.save.mock.calls[1]![0]).toMatchObject({expectedVersion:'y'.repeat(43)});
});
test('confirmed expense success survives a monthly-total refresh failure without resubmission',async()=>{
 const client=expenseClient();client.context.mockResolvedValueOnce({state:'ok',value:context}).mockResolvedValue({state:'error',code:'sheets_unavailable'});open(client);await fill();
 expect(await screen.findByRole('status',{name:'Expense saved.'})).toBeVisible();await waitFor(()=>expect(client.context).toHaveBeenCalledTimes(2));expect(screen.getByText(/Monthly total unavailable/i)).toBeVisible();expect(client.save).toHaveBeenCalledOnce();
});
test('a confirmed save refreshes the sheet aggregate instead of adding a converted total in the browser',async()=>{
 const client=expenseClient();client.context.mockResolvedValueOnce({state:'ok',value:context}).mockResolvedValue({state:'ok',value:{...context,categories:[{...context.categories[0]!,monthlyTotal:{period:'2026-11',status:'available',amount:12611,currency:'KZT'}}]}});open(client);await fill();
 expect(await screen.findByText(/November 2026.*12,611/)).toBeVisible();expect(client.save).toHaveBeenCalledOnce();
});
test('saved expense with failed comment clears only the numeric draft and offers a fresh comment-only review',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'ok',value:{expense:'saved',comment:'failed'}});client.preview.mockResolvedValueOnce({state:'ok',value:preview}).mockResolvedValue({state:'ok',value:{...preview,expectedVersion:'y'.repeat(43)}});open(client);await fill();
 expect(await screen.findByText('Expense saved. Comment was not added.')).toBeVisible();expect(screen.getByLabelText('Comment (optional)')).toHaveValue('');expect(screen.queryByRole('button',{name:'Remove 5.00 AED'})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Review comment only'}));expect(await screen.findByRole('button',{name:'Add comment only'})).toBeVisible();expect(client.comment).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Add comment only'}));await waitFor(()=>expect(client.comment).toHaveBeenCalledExactlyOnceWith({date:'2026-11-27',amounts:['5'],categoryId:'groceries',currency:'AED',comment:'Receipt',expectedVersion:'y'.repeat(43)},'memory-csrf'));
 expect(client.save).toHaveBeenCalledOnce();expect(await screen.findByText('Comment added. Expense unchanged.')).toBeVisible();
});
test('unknown comment delivery requires inspection and an explicit fresh comment request, never another expense',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'ok',value:{expense:'saved',comment:'unknown'}});client.comment.mockResolvedValueOnce({state:'uncertain'});open(client);await fill();
 expect(await screen.findByText(/Expense saved.*comment result could not be confirmed/i)).toBeVisible();expect(screen.getByText(/check.*comments.*before/i)).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Review comment only'}));fireEvent.click(await screen.findByRole('button',{name:'Add comment only'}));
 expect(await screen.findByText(/comment result could not be confirmed/i)).toBeVisible();expect(client.comment).toHaveBeenCalledOnce();expect(client.save).toHaveBeenCalledOnce();
});
test('expired preview cannot save or automatically resume, and preserves the in-memory draft',async()=>{
 const client=expenseClient();client.preview.mockResolvedValue({state:'error',code:'unauthenticated'});open(client);await fill();
 expect(await screen.findByRole('link',{name:'Sign in again'})).toBeVisible();expect(screen.getByRole('button',{name:'Remove 5.00 AED'})).toBeVisible();expect(client.save).not.toHaveBeenCalled();
});
test('an unmounted form cannot turn its late preview into a write',async()=>{
 const client=expenseClient();const pending=deferred<ApiResult<ExpensePreview>>();client.preview.mockReturnValueOnce(pending.promise);const view=open(client);await fill();view.unmount();
 await act(async()=>{pending.resolve({state:'ok',value:preview});});expect(client.save).not.toHaveBeenCalled();
});
test('known not-saved outcome keeps amounts/comment and never reports confirmed success',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'ok',value:{expense:'not_saved',comment:'not_requested'}});open(client);await fill();
 expect(await screen.findByText('Expense was not saved.')).toBeVisible();expect(screen.getByRole('button',{name:'Remove 5.00 AED'})).toBeVisible();expect(screen.getByLabelText('Comment (optional)')).toHaveValue('Receipt');expect(client.save).toHaveBeenCalledOnce();
});
test('later expenses cannot silently discard an earlier pending comment',async()=>{
 const client=expenseClient();client.save.mockResolvedValue({state:'ok',value:{expense:'saved',comment:'failed'}});open(client);await fill(['5'],'First receipt');
 await screen.findByText('Expense saved. Comment was not added.');await fill(['6'],'Second receipt');
 await waitFor(()=>expect(client.save).toHaveBeenCalledTimes(2));expect(screen.getByText('First receipt')).toBeVisible();expect(screen.getByText('Second receipt')).toBeVisible();expect(screen.getAllByRole('button',{name:'Review comment only'})).toHaveLength(2);
});
test('a pending direct save blocks amount edits and Options, and repeated Enter cannot dispatch twice',async()=>{
 const client=expenseClient();const pending=deferred<ApiResult<ExpenseOutcome>>();client.save.mockReturnValueOnce(pending.promise);open(client);await fill();
 await waitFor(()=>expect(client.save).toHaveBeenCalledOnce());expect(screen.getByLabelText('Amount')).toBeDisabled();expect(screen.getByLabelText('Date')).toBeDisabled();expect(screen.getByRole('button',{name:'Go to today'})).toBeDisabled();
 fireEvent.keyDown(screen.getByLabelText('Amount'),{key:'Enter'});expect(client.save).toHaveBeenCalledOnce();await act(async()=>{pending.resolve({state:'ok',value:{expense:'saved',comment:'not_requested'}});});
});

test('confirmed Add success expires after 500 milliseconds',async()=>{
 const client=expenseClient();const pending=deferred<ApiResult<ExpenseOutcome>>();client.save.mockReturnValueOnce(pending.promise);open(client);await fill();await waitFor(()=>expect(client.save).toHaveBeenCalledOnce());
 vi.useFakeTimers();try { await act(async()=>{pending.resolve({state:'ok',value:{expense:'saved',comment:'not_requested'}});});expect(screen.getByRole('status',{name:'Expense saved.'})).toBeVisible();act(()=>vi.advanceTimersByTime(500));expect(screen.queryByRole('status',{name:'Expense saved.'})).not.toBeInTheDocument(); } finally { vi.useRealTimers(); }
});

test('a new uncertain save restores its warning after dismissal without automatic retry',async()=>{
 const client=expenseClient();client.save.mockResolvedValue({state:'uncertain'});open(client);await fill();const warning=await screen.findByText(/could not confirm whether the expense was saved/i);fireEvent.click(warning.parentElement!.querySelector('button')!);expect(screen.queryByText(/could not confirm whether the expense was saved/i)).not.toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Submit'}));fireEvent.click(await screen.findByRole('button',{name:'Confirm amounts'}));expect(await screen.findByText(/could not confirm whether the expense was saved/i)).toBeVisible();expect(client.save).toHaveBeenCalledTimes(2);
});

test('partial comment outcome remains after five seconds and preserves recovery',async()=>{
 const client=expenseClient();const pending=deferred<ApiResult<ExpenseOutcome>>();client.save.mockReturnValueOnce(pending.promise);open(client);await fill();await waitFor(()=>expect(client.save).toHaveBeenCalledOnce());vi.useFakeTimers();try{await act(async()=>{pending.resolve({state:'ok',value:{expense:'saved',comment:'failed'}});});act(()=>vi.advanceTimersByTime(6000));expect(screen.getByText('Expense saved. Comment was not added.')).toBeVisible();expect(screen.getByRole('button',{name:'Review comment only'})).toBeVisible();}finally{vi.useRealTimers();}
});
test('success feedback does not obstruct editing a new draft',async()=>{
 const client=expenseClient();open(client);await fill();
 expect(await screen.findByRole('status',{name:'Expense saved.'})).toBeVisible();
 fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'12'}});
 expect(screen.getByLabelText('Amount')).toHaveValue('12');
 expect(screen.getByLabelText('Category')).toHaveAttribute('data-value','groceries');
 expect(screen.getByLabelText('Currency')).toHaveAttribute('data-value','AED');
});

test('an older success timer cannot remove a later confirmed success',async()=>{
 const client=expenseClient();const first=deferred<ApiResult<ExpenseOutcome>>(),second=deferred<ApiResult<ExpenseOutcome>>();client.save.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);open(client);await fill();await waitFor(()=>expect(client.save).toHaveBeenCalledTimes(1));vi.useFakeTimers();try{await act(async()=>{first.resolve({state:'ok',value:{expense:'saved',comment:'not_requested'}});});act(()=>vi.advanceTimersByTime(400));fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'7'}});fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'New receipt'}});await act(async()=>{fireEvent.click(screen.getByRole('button',{name:'Submit'}));});expect(client.save).toHaveBeenCalledTimes(2);await act(async()=>{second.resolve({state:'ok',value:{expense:'saved',comment:'saved'}});});expect(screen.getByRole('status',{name:'Expense saved. Comment added.'})).toBeVisible();act(()=>vi.advanceTimersByTime(100));expect(screen.getByRole('status',{name:'Expense saved. Comment added.'})).toBeVisible();expect(screen.getByLabelText('Category')).toHaveAttribute('data-value','groceries');expect(screen.getByLabelText('Currency')).toHaveAttribute('data-value','AED');act(()=>vi.advanceTimersByTime(400));expect(screen.queryByRole('status',{name:'Expense saved. Comment added.'})).not.toBeInTheDocument();}finally{vi.useRealTimers();}
});

test('stale Add immediately refreshes the current cell without replaying the draft',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'});client.preview.mockResolvedValueOnce({state:'ok',value:preview}).mockResolvedValueOnce({state:'ok',value:{...preview,expectedVersion:'y'.repeat(43),currentCell:{...preview.currentCell,hasData:true,formula:'=70',calculatedTotal:70},proposedFormula:'=70+5',warnings:['existing_data']}});open(client);await fill();
 expect(await screen.findByText('=70')).toBeVisible();expect(screen.getByText(/70.00 KZT/)).toBeVisible();expect(screen.getByRole('button',{name:'Confirm amounts'})).toBeVisible();expect(client.save).toHaveBeenCalledOnce();expect(client.preview).toHaveBeenCalledTimes(2);
});

test('recorded cell becoming empty before the first preview requires explicit review',async()=>{
 const client=expenseClient();client.context.mockResolvedValue({state:'ok',value:{...context,categories:context.categories.map((c,i)=>i===0?{...c,recordedExpense:{date:context.date,status:'recorded' as const,amount:70,currency:'KZT',formula:'=70'}}:c)}});open(client);await fill();expect(await screen.findByText('This cell is empty.')).toBeVisible();expect(screen.getByText(/The cell changed. Review the latest/)).toBeVisible();expect(client.save).not.toHaveBeenCalled();
});
test('repeated stale Add responses each refresh and require a separate confirmation',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'}).mockResolvedValueOnce({state:'error',code:'cell_changed'});client.preview.mockResolvedValueOnce({state:'ok',value:preview}).mockResolvedValueOnce({state:'ok',value:{...preview,expectedVersion:'y'.repeat(43)}}).mockResolvedValueOnce({state:'ok',value:{...preview,expectedVersion:'z'.repeat(43),currentCell:{...preview.currentCell,hasData:true,formula:'=70',calculatedTotal:70},warnings:['existing_data']}});open(client);await fill();await screen.findByText('This cell is empty.');expect(client.save).toHaveBeenCalledOnce();fireEvent.click(screen.getByRole('button',{name:'Confirm amounts'}));await screen.findByText('=70');expect(client.save).toHaveBeenCalledTimes(2);expect(client.preview).toHaveBeenCalledTimes(3);fireEvent.click(screen.getByRole('button',{name:'Confirm amounts'}));await waitFor(()=>expect(client.save).toHaveBeenCalledTimes(3));expect(client.save.mock.calls[2]![0]).toMatchObject({expectedVersion:'z'.repeat(43),acknowledgeExistingData:true});
});
test('failed conflict preview preserves draft and explicit Submit retries only the preview',async()=>{
 const client=expenseClient();client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'});client.preview.mockResolvedValueOnce({state:'ok',value:preview}).mockResolvedValueOnce({state:'error',code:'unavailable'}).mockResolvedValueOnce({state:'ok',value:preview});open(client);await fill();await screen.findByRole('alert');expect(screen.getByRole('button',{name:'Remove 5.00 AED'})).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Submit'}));expect(await screen.findByRole('button',{name:'Confirm amounts'})).toBeVisible();expect(client.save).toHaveBeenCalledOnce();
});

test('a stale Add with a changed deduction shows the fresh proposal for confirmation',async()=>{
 const client=expenseClient();client.context.mockResolvedValue({state:'ok',value:{...context,categories:[{...context.categories[0]!,deduction:{state:'linked',categoryId:'electronics'}},context.categories[1]!]}});const old={...preview,currentCell:{...preview.currentCell,hasData:true,formula:'=5-D16',calculatedTotal:5},warnings:['existing_data'] as const,deduction:{state:'linked' as const,categoryId:'electronics',label:'Electronics',date:context.date,currency:'KZT',observation:{status:'empty' as const}}};client.preview.mockResolvedValueOnce({state:'ok',value:{...old,warnings:[...old.warnings]}}).mockResolvedValueOnce({state:'ok',value:{...preview,currentCell:{...preview.currentCell,hasData:true,formula:'=80',calculatedTotal:80},proposedFormula:'=80+5',expectedVersion:'y'.repeat(43),warnings:['existing_data']}});client.save.mockResolvedValueOnce({state:'error',code:'cell_changed'});open(client);await fill();fireEvent.click(await screen.findByRole('button',{name:'Confirm amounts'}));expect(await screen.findByText('=80')).toBeVisible();expect(screen.getByText('=80+5')).toBeVisible();expect(screen.queryByText(/Review it again before saving/)).not.toBeInTheDocument();expect(client.save).toHaveBeenCalledOnce();
});

test('floating feedback follows Add preflight and save', async () => {
  const client = expenseClient();
  const checking = deferred<ApiResult<ExpensePreview>>();
  const saving = deferred<ApiResult<ExpenseOutcome>>();
  client.preview.mockReturnValueOnce(checking.promise);
  client.save.mockReturnValueOnce(saving.promise);
  open(client);
  await fill();
  expect(screen.getByRole('status', { name: 'Checking expense…' })).toBeVisible();
  await act(async () => checking.resolve({ state: 'ok', value: preview }));
  expect(screen.getByRole('status', { name: 'Saving…' })).toBeVisible();
  await act(async () => saving.resolve({ state: 'ok', value: { expense: 'saved', comment: 'not_requested' } }));
  expect(screen.getByRole('status', { name: 'Expense saved.' })).toBeVisible();
});

test('review has no floating cue until confirmation and partial success has no check', async () => {
  const client = expenseClient();
  client.preview.mockResolvedValue({ state: 'ok', value: { ...preview, currentCell: { ...preview.currentCell, hasData: true }, warnings: ['existing_data'] } });
  const saving = deferred<ApiResult<ExpenseOutcome>>();
  client.save.mockReturnValueOnce(saving.promise);
  open(client);
  await fill();
  const confirm = await screen.findByRole('button', { name: 'Confirm amounts' });
  expect(screen.queryByRole('status', { name: 'Checking expense…' })).not.toBeInTheDocument();
  expect(screen.queryByRole('status', { name: 'Saving…' })).not.toBeInTheDocument();
  fireEvent.click(confirm);
  fireEvent.click(confirm);
  expect(client.save).toHaveBeenCalledOnce();
  expect(screen.getByRole('status', { name: 'Saving…' })).toBeVisible();
  await act(async () => saving.resolve({ state: 'ok', value: { expense: 'saved', comment: 'failed' } }));
  expect(screen.queryByRole('status', { name: 'Expense saved.' })).not.toBeInTheDocument();
  expect(screen.getByText('Expense saved. Comment was not added.')).toBeVisible();
});
