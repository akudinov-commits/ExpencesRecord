import { choosePicker, waitForPicker } from '../../support/pickers.js';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { ExpenseScreen } from '../../../src/features/expenses/ExpenseScreen.js';
import type { ExpenseNavigation } from '../../../src/features/expenses/ExpenseScreen.js';
import { createAppearanceSetting } from '../../../src/features/options/appearance.js';
import { context, deferred, expenseClient, today } from '../../support/expenses.js';
import type { ApiResult, ExpenseContext } from '../../../src/api/expenses.js';
afterEach(()=>{delete document.documentElement.dataset.theme;});
function open(client=expenseClient(),now=today,storage={getItem:vi.fn().mockReturnValue('light'),setItem:vi.fn()}){
 const navigation=createRef<ExpenseNavigation>();render(<ExpenseScreen ref={navigation} client={client} csrfToken="memory-csrf" now={now} appearanceSetting={createAppearanceSetting(storage,()=>false)} />);return {client,storage,navigation};
}
async function choose(){await waitForPicker();choosePicker('Category','groceries');choosePicker('Currency','AED');}
function add(value:string){fireEvent.change(screen.getByLabelText('Amount'),{target:{value}});fireEvent.click(screen.getByRole('button',{name:'Add amount'}));}
test('entry defaults to the local calendar date/weekday and shows only the selected category monthly note',async()=>{
 open();await choose();expect(screen.getByText('Today · Fri, 27 Nov 2026')).toBeVisible();expect(screen.getByText(/November 2026.*12,500/)).toHaveTextContent('KZT');
 choosePicker('Category','electronics');expect(screen.getByText(/November 2026.*0.00 KZT/)).toBeVisible();
 expect(screen.getByLabelText('Amount')).toHaveAttribute('inputmode','decimal');
});
test('stack Add, Enter and unfinished Submit preserve separate normalized amounts and one group',async()=>{
 const {client}=open();await choose();add('5');fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'10'}});fireEvent.keyDown(screen.getByLabelText('Amount'),{key:'Enter'});add('12');
 expect(within(screen.getByRole('list',{name:'Amounts in this entry'})).getAllByRole('listitem')).toHaveLength(3);
 fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'0,10'}});fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'Receipt'}});
 fireEvent.click(screen.getByRole('button',{name:'Submit'}));
 await waitFor(()=>expect(client.preview).toHaveBeenCalledExactlyOnceWith({date:'2026-11-27',categoryId:'groceries',currency:'AED',amounts:['5','10','12','0.1'],comment:'Receipt'},'memory-csrf'));
});
test('invalid pending input blocks Submit instead of silently discarding it',async()=>{
 const {client}=open();await choose();add('5');fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'1,000.00'}});fireEvent.click(screen.getByRole('button',{name:'Submit'}));
 expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid','true');expect(client.preview).not.toHaveBeenCalled();
});
test('Remove edits the queue and the subtotal stays decimal-exact',async()=>{
 open();await choose();add('0.1');add('0.2');expect(screen.getByText('Entry total: 0.30 AED')).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Remove 0.10 AED'}));expect(screen.getByText('Entry total: 0.20 AED')).toBeVisible();
});
test('gear Options, explicit appearance and Back preserve the draft and write only the theme enum',async()=>{
 const {storage,client,navigation}=open();await choose();add('5');fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'Keep me'}});
 act(()=>navigation.current?.settings());fireEvent.click(screen.getByRole('radio',{name:'Dark'}));
 expect(document.documentElement).toHaveAttribute('data-theme','dark');expect(storage.setItem).toHaveBeenCalledExactlyOnceWith('expences-record.appearance','dark');
 fireEvent.click(screen.getByRole('button',{name:'Back'}));expect(screen.getByLabelText('Comment (optional)')).toHaveValue('Keep me');expect(screen.getByRole('button',{name:'Remove 5.00 AED'})).toBeVisible();expect(client.preview).not.toHaveBeenCalled();
});
test('blocked theme storage reports a temporary setting without losing the draft',async()=>{
 const storage={getItem:vi.fn().mockReturnValue('light'),setItem:vi.fn().mockImplementation(()=>{throw new Error('blocked');})};const {navigation}=open(expenseClient(),today,storage);await choose();
 act(()=>navigation.current?.settings());fireEvent.click(screen.getByRole('radio',{name:'Dark'}));expect(screen.getByText(/temporary.*device/i)).toBeVisible();
});
test('past-date weekday/month and app-return midnight classification leave the selected date unchanged',async()=>{
 let current=today();open(expenseClient(),()=>current);await choose();current=new Date(2026,10,28,1);act(()=>{fireEvent.focus(window);});
 expect(screen.getByText('Past date · Fri, 27 Nov 2026')).toBeVisible();
 fireEvent.change(screen.getByLabelText('Date'),{target:{value:'2026-10-15'}});
 await waitFor(()=>expect(screen.getByText('Past date · Thu, 15 Oct 2026')).toBeVisible());expect(await screen.findByText(/October 2026.*12,500/)).toBeVisible();
});
test('obsolete catalog replies cannot overwrite a new date or its monthly note',async()=>{
 const client=expenseClient();const old=deferred<ApiResult<ExpenseContext>>();client.context.mockReturnValueOnce(old.promise);open(client);
 fireEvent.change(screen.getByLabelText('Date'),{target:{value:'2026-10-15'}});
 await choose();await act(async()=>{old.resolve({state:'ok',value:context});});
 expect(screen.queryByText(/November 2026.*12,500/)).not.toBeInTheDocument();expect(screen.getByText(/October 2026.*12,500/)).toBeVisible();
});
test('unconfigured dates expose a clear usable date selection without guessing a catalog',async()=>{
 const client=expenseClient();client.context.mockResolvedValue({state:'error',code:'year_not_configured'});open(client);
 expect(await screen.findByText('This year is not configured. Choose another date.')).toBeVisible();expect(screen.getByLabelText('Date')).toBeEnabled();expect(client.save).not.toHaveBeenCalled();
});
test('Settings receives focus and Back restores focus to the entry',async()=>{
 const {navigation}=open();await choose();act(()=>navigation.current?.settings());
 expect(screen.getByRole('heading',{name:'Settings'})).toHaveFocus();
 fireEvent.click(screen.getByRole('button',{name:'Back'}));expect(screen.getByLabelText('Amount')).toHaveFocus();
});
test('an oversized stack and comment are rejected without dropping queued amounts',async()=>{
 const {client}=open();await choose();for(let i=0;i<20;i++)add('1');add('2');
 expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid','true');expect(screen.getAllByRole('listitem')).toHaveLength(20);
 fireEvent.change(screen.getByLabelText('Amount'),{target:{value:''}});fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'😀'.repeat(376)}});fireEvent.click(screen.getByRole('button',{name:'Submit'}));
 expect(screen.getByLabelText('Comment (optional)')).toHaveAttribute('aria-invalid','true');expect(client.preview).not.toHaveBeenCalled();expect(client.save).not.toHaveBeenCalled();
});

test('one always-visible Date field combines display and native picker activation',async()=>{
 open();await choose();const date=screen.getByLabelText('Date');
 expect(date).toHaveAttribute('type','date');expect(date).toHaveValue('2026-11-27');expect(date).toHaveAccessibleDescription('Today · Fri, 27 Nov 2026');
 expect(screen.queryByRole('button',{name:'Change date'})).not.toBeInTheDocument();expect(document.querySelectorAll('input[type="date"]')).toHaveLength(1);
 const showPicker=vi.fn();Object.defineProperty(date,'showPicker',{value:showPicker,configurable:true});fireEvent.click(date);fireEvent.keyDown(date,{key:'Enter'});fireEvent.keyDown(date,{key:' '});expect(showPicker).toHaveBeenCalledTimes(3);
 fireEvent.change(date,{target:{value:'2026-10-15'}});expect(screen.getByText('Past date · Thu, 15 Oct 2026')).toBeVisible();
});

test('Date remains usable when native picker activation is unavailable or refused',async()=>{
 open();await choose();const date=screen.getByLabelText('Date');
 Object.defineProperty(date,'showPicker',{value:undefined,configurable:true});fireEvent.click(date);expect(date).toHaveFocus();
 date.blur();Object.defineProperty(date,'showPicker',{value:()=>{throw new Error('activation unavailable');},configurable:true});fireEvent.click(date);expect(date).toHaveFocus();
});

test('Today uses tap-time local date after rollover and preserves the draft without picker or submit',async()=>{
 let current=new Date(2026,10,27,23,59);const client=expenseClient();open(client,()=>current);await choose();fireEvent.change(screen.getByLabelText('Date'),{target:{value:'2026-10-15'}});await waitFor(()=>expect(client.context).toHaveBeenCalledWith('2026-10-15'));fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'12'}});fireEvent.change(screen.getByLabelText('Comment (optional)'),{target:{value:'Keep receipt'}});const showPicker=vi.fn();Object.defineProperty(screen.getByLabelText('Date'),'showPicker',{value:showPicker,configurable:true});current=new Date(2026,10,28,0,1);fireEvent.click(screen.getByRole('button',{name:'Go to today'}));expect(screen.getByLabelText('Date')).toHaveValue('2026-11-28');expect(screen.getByText('Today · Sat, 28 Nov 2026')).toBeVisible();await waitFor(()=>expect(client.context).toHaveBeenCalledWith('2026-11-28'));expect(screen.getByLabelText('Amount')).toHaveValue('12');expect(screen.getByLabelText('Comment (optional)')).toHaveValue('Keep receipt');expect(showPicker).not.toHaveBeenCalled();expect(client.preview).not.toHaveBeenCalled();expect(client.save).not.toHaveBeenCalled();
});
test('Today on the selected date preserves the same-day deduction and avoids reload',async()=>{
 const client=expenseClient();client.context.mockImplementation(async date=>({state:'ok',value:{...context,date,categories:[{...context.categories[0]!,deduction:{state:'none'}},{...context.categories[1]!,recordedExpense:{date,status:'empty'}}]}}));open(client);await choose();choosePicker('Deduct category (optional)','electronics');const calls=client.context.mock.calls.length;fireEvent.click(screen.getByRole('button',{name:'Go to today'}));expect(screen.getByLabelText('Deduct category (optional)')).toHaveAttribute('data-value','electronics');expect(client.context).toHaveBeenCalledTimes(calls);expect(client.preview).not.toHaveBeenCalled();
});

test('groups pasted amount while sending plain value to preview',async()=>{
 const {client}=open();await choose();const input=screen.getByLabelText('Amount');fireEvent.change(input,{target:{value:'1\u00a0234\u202f567.00'}});expect(input).toHaveValue('1 234 567.00');fireEvent.click(screen.getByRole('button',{name:'Submit'}));await waitFor(()=>expect(client.preview).toHaveBeenCalledWith(expect.objectContaining({amounts:['1234567']}),'memory-csrf'));
});

test('keeps caret around grouping spaces for insertion, replacement and deletion',async()=>{
 open();await choose();const input=screen.getByLabelText('Amount') as HTMLInputElement;input.focus();
 fireEvent.change(input,{target:{value:'1234567,00',selectionStart:7,selectionEnd:7}});expect(input).toHaveValue('1 234 567,00');expect(input.selectionStart).toBe(9);
 input.setSelectionRange(3,3);fireEvent.change(input,{target:{value:'1 2934 567,00',selectionStart:4,selectionEnd:4}});expect(input).toHaveValue('12 934 567,00');expect(input.selectionStart).toBe(4);
 input.setSelectionRange(0,3);fireEvent.change(input,{target:{value:'8 934 567,00',selectionStart:1,selectionEnd:1}});expect(input).toHaveValue('8 934 567,00');expect(input.selectionStart).toBe(1);
 input.setSelectionRange(2,2);fireEvent.keyDown(input,{key:'Backspace'});expect(input).toHaveValue('934 567,00');expect(input.selectionStart).toBe(0);
 input.setSelectionRange(3,3);fireEvent.keyDown(input,{key:'Delete'});expect(input).toHaveValue('93 467,00');expect(input.selectionStart).toBe(4);
});

test('fraction spaces remain invalid and modifier deletion is left to the browser',async()=>{
 const {client}=open();await choose();const input=screen.getByLabelText('Amount') as HTMLInputElement;fireEvent.change(input,{target:{value:'1.2 3'}});expect(input).toHaveValue('1.2 3');fireEvent.click(screen.getByRole('button',{name:'Submit'}));expect(input).toHaveAttribute('aria-invalid','true');expect(client.preview).not.toHaveBeenCalled();input.setSelectionRange(4,4);expect(fireEvent.keyDown(input,{key:'Backspace'})).toBe(true);expect(input).toHaveValue('1.2 3');
 fireEvent.change(input,{target:{value:'1234'}});input.setSelectionRange(2,2);expect(fireEvent.keyDown(input,{key:'Backspace',ctrlKey:true})).toBe(true);expect(input).toHaveValue('1 234');
});

test('category picker displays decorative icons in its selected value and options and supports keyboard dismissal',async()=>{
 open(); const picker=screen.getByRole('combobox',{name:'Category'}); await waitFor(()=>expect(picker).toBeEnabled()); expect(picker.querySelector('svg[aria-hidden="true"]')).not.toBeNull(); picker.focus(); fireEvent.keyDown(picker,{key:'ArrowDown'}); expect(screen.getByRole('listbox')).toBeVisible(); expect(screen.getByRole('option',{name:'Supermarket'}).querySelector('svg[aria-hidden="true"]')).not.toBeNull(); fireEvent.keyDown(picker,{key:'Escape'}); expect(screen.queryByRole('listbox')).not.toBeInTheDocument(); expect(picker).toHaveFocus();
});
