import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ExpenseScreen } from '../../../src/features/expenses/ExpenseScreen.js';
import type { ExpenseNavigation } from '../../../src/features/expenses/ExpenseScreen.js';
import { editClient } from '../../support/expense-edit.js';
import { context, expenseClient, today } from '../../support/expenses.js';

async function open() {
 const add=expenseClient(), edit=editClient(), ref=createRef<ExpenseNavigation>();
 add.context.mockResolvedValue({state:'ok',value:{...structuredClone(context),categories:[{...context.categories[0]!,recordedExpense:{date:context.date,status:'recorded',amount:5,currency:'KZT',formula:'=5'}}]}});
 render(<ExpenseScreen ref={ref} client={add} editClient={edit} csrfToken="csrf" now={today}/>); await screen.findByRole('option',{name:'Supermarket'}); fireEvent.change(screen.getByLabelText('Category'),{target:{value:'groceries'}}); fireEvent.click(screen.getByRole('button',{name:'Edit recorded expense'})); fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value:'9'}}); fireEvent.click(screen.getByRole('button',{name:'Review changes'})); await screen.findByRole('heading',{name:'Review changes'}); return {ref,edit};
}
async function roundTrip(ref:React.RefObject<ExpenseNavigation|null>, heading:string) { act(()=>ref.current?.settings()); expect(screen.getByRole('heading',{name:'Settings'})).toHaveFocus(); fireEvent.click(screen.getByRole('button',{name:'Back'})); expect(screen.getByRole('heading',{name:heading})).toHaveFocus(); }
test('Settings preserves the mounted Edit review',async()=>{const {ref,edit}=await open(); await roundTrip(ref,'Review changes'); expect(edit.snapshot).toHaveBeenCalledOnce(); expect(edit.preview).toHaveBeenCalledOnce(); expect(edit.save).not.toHaveBeenCalled();});
test.each(['unknown','partial'])('Settings preserves Edit %s recovery',async outcome=>{const {ref,edit}=await open(); edit.save.mockResolvedValue(outcome==='unknown'?{state:'uncertain'}:{state:'ok',value:{expense:'saved',comment:'failed'}}); fireEvent.click(screen.getByRole('button',{name:'Save changes'})); const heading=outcome==='unknown'?'Save not confirmed':'Edit result'; await screen.findByRole('heading',{name:heading}); await roundTrip(ref,heading); expect(edit.save).toHaveBeenCalledOnce(); expect(edit.snapshot).toHaveBeenCalledOnce();});
