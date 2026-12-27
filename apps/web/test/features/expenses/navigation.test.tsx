import { choosePicker, waitForPicker } from '../../support/pickers.js';
import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ExpenseScreen } from '../../../src/features/expenses/ExpenseScreen.js';
import type { ExpenseNavigation } from '../../../src/features/expenses/ExpenseScreen.js';
import { editClient, editSnapshot, editPreview } from '../../support/expense-edit.js';
import { context, expenseClient, today } from '../../support/expenses.js';

async function open() {
 const add=expenseClient(), edit=editClient(), ref=createRef<ExpenseNavigation>();
 add.context.mockResolvedValue({state:'ok',value:{...structuredClone(context),categories:[{...context.categories[0]!,recordedExpense:{date:context.date,status:'recorded',amount:5,currency:'KZT',formula:'=5'}}]}});
 render(<ExpenseScreen ref={ref} client={add} editClient={edit} csrfToken="csrf" now={today}/>); await waitForPicker(); choosePicker('Category','groceries'); fireEvent.click(screen.getByRole('button',{name:'Edit recorded expense'})); fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value:'9'}}); fireEvent.click(screen.getByRole('button',{name:'Review changes'})); await screen.findByRole('heading',{name:'Review changes'}); return {ref,edit};
}
async function roundTrip(ref:React.RefObject<ExpenseNavigation|null>, heading:string) { act(()=>ref.current?.settings()); expect(screen.getByRole('heading',{name:'Settings'})).toHaveFocus(); fireEvent.click(screen.getByRole('button',{name:'Back'})); expect(screen.getByRole('heading',{name:heading})).toHaveFocus(); }
test('Settings preserves the mounted Edit review',async()=>{const {ref,edit}=await open(); await roundTrip(ref,'Review changes'); expect(edit.snapshot).toHaveBeenCalledOnce(); expect(edit.preview).toHaveBeenCalledOnce(); expect(edit.save).not.toHaveBeenCalled();});
test.each(['unknown','partial'])('Settings preserves Edit %s recovery',async outcome=>{const {ref,edit}=await open(); edit.save.mockResolvedValue(outcome==='unknown'?{state:'uncertain'}:{state:'ok',value:{expense:'saved',comment:'failed'}}); fireEvent.click(screen.getByRole('button',{name:'Save changes'})); const heading=outcome==='unknown'?'Save not confirmed':'Edit result'; await screen.findByRole('heading',{name:heading}); await roundTrip(ref,heading); expect(edit.save).toHaveBeenCalledOnce(); expect(edit.snapshot).toHaveBeenCalledOnce();});

test('Add then Edit a synthetic supermarket expense and review its missed deduction',async()=>{
 const add=expenseClient(),edit=editClient();const alcohol={id:'alcohol',label:'Duty Free (алкоголь)',recordedExpense:{date:context.date,status:'recorded' as const,amount:2,currency:'KZT',formula:null}};const initial={...context,categories:[{...context.categories[0]!,deduction:{state:'none' as const},recordedExpense:{date:context.date,status:'empty' as const}},alcohol]};const recorded={...initial,categories:[{...initial.categories[0]!,recordedExpense:{date:context.date,status:'recorded' as const,amount:5,currency:'KZT',formula:'=(5)'}},alcohol]};add.context.mockResolvedValueOnce({state:'ok',value:initial}).mockResolvedValue({state:'ok',value:recorded});
 edit.snapshot.mockResolvedValue({state:'ok',value:{...editSnapshot,currentCell:{...editSnapshot.currentCell,formula:'=(5)',calculatedTotal:5},editor:{mode:'structured',rows:[{amount:'5',currency:'KZT'}]},deduction:{state:'none'}}});edit.preview.mockResolvedValue({state:'ok',value:{...editPreview,deduction:{state:'linked',categoryId:'alcohol',label:alcohol.label,date:context.date,currency:'KZT',observation:{status:'recorded',amount:2}}}});
 render(<ExpenseScreen client={add} editClient={edit} csrfToken="csrf" now={today}/>);await waitForPicker();choosePicker('Category','groceries');choosePicker('Currency','KZT');fireEvent.change(screen.getByLabelText('Amount'),{target:{value:'5'}});fireEvent.click(screen.getByRole('button',{name:'Submit'}));await screen.findByRole('status',{name:'Expense saved.'});fireEvent.click(await screen.findByRole('button',{name:'Edit recorded expense'}));await screen.findByLabelText('Amount 1');choosePicker('Deduct category (optional)','alcohol');expect(screen.getByText('Already recorded: 2.00 KZT on this date.')).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Review changes'}));await screen.findByRole('heading',{name:'Review changes'});expect(edit.preview.mock.calls[0]![0]).toMatchObject({deduction:{mode:'set',categoryId:'alcohol'}});expect(edit.save).not.toHaveBeenCalled();
});
