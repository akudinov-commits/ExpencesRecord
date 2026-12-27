import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ExpenseEdit } from '../../../src/features/expense-edit/ExpenseEdit.js';
import type { EditNavigation } from '../../../src/features/expense-edit/ExpenseEdit.js';
import { editClient, editSnapshot } from '../../support/expense-edit.js';
import { today } from '../../support/expenses.js';

function setup() { const client=editClient(), close=vi.fn(), ref=createRef<EditNavigation>(); render(<ExpenseEdit ref={ref} client={client} target={{date:editSnapshot.date,categoryId:editSnapshot.categoryId}} csrfToken="csrf" now={today()} onClose={close} />); return {client,close,ref}; }
test('Home asks before discarding dirty Edit and Keep editing retains its draft', async()=>{
 const {ref,close}=setup(); fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value:'9'}}); ref.current?.home(); expect(await screen.findByText('Discard your changes?')).toBeVisible(); fireEvent.click(screen.getByRole('button',{name:'Keep editing'})); expect(screen.getByLabelText('Amount 1')).toHaveValue('9'); expect(close).not.toHaveBeenCalled(); ref.current?.home(); fireEvent.click(await screen.findByRole('button',{name:'Discard changes'})); expect(close).toHaveBeenCalledWith(false);
});
test('Home from dirty Edit review exposes discard and Keep editing', async()=>{
 const {ref,close}=setup(); fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value:'9'}}); fireEvent.click(screen.getByRole('button',{name:'Review changes'})); await screen.findByRole('heading',{name:'Review changes'}); ref.current?.home(); expect(await screen.findByText('Discard your changes?')).toBeVisible(); fireEvent.click(screen.getByRole('button',{name:'Keep editing'})); expect(screen.getByLabelText('Amount 1')).toHaveValue('9'); expect(close).not.toHaveBeenCalled();
});
test.each(['unknown','partial'])('Home retains %s recovery without another write', async outcome=>{
 const {ref,client,close}=setup(); client.save.mockResolvedValue(outcome==='unknown'?{state:'uncertain'}:{state:'ok',value:{expense:'saved',comment:'failed'}}); fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value:'9'}}); fireEvent.click(screen.getByRole('button',{name:'Review changes'})); fireEvent.click(await screen.findByRole('button',{name:'Save changes'})); await screen.findByRole('heading',{name:outcome==='unknown'?'Save not confirmed':'Edit result'}); ref.current?.home(); const notice=await screen.findByText(/Home is unavailable/); expect(notice).toBeVisible(); fireEvent.click(notice.parentElement!.querySelector('button')!); expect(screen.queryByText(/Home is unavailable/)).not.toBeInTheDocument(); ref.current?.home(); expect(await screen.findByText(/Home is unavailable/)).toBeVisible(); expect(client.save).toHaveBeenCalledOnce(); expect(close).not.toHaveBeenCalled();
});
test.each([{expense:'saved',comment:'saved'},{expense:'not_saved',comment:'not_requested'},{expense:'unchanged',comment:'not_requested'}] as const)('Home leaves known result $expense/$comment without repeating a save',async outcome=>{
 const {ref,client,close}=setup();client.save.mockResolvedValue({state:'ok',value:outcome});fireEvent.change(await screen.findByLabelText('Amount 1'),{target:{value:'9'}});fireEvent.click(screen.getByRole('button',{name:'Review changes'}));fireEvent.click(await screen.findByRole('button',{name:'Save changes'}));await screen.findByRole('heading',{name:outcome.expense==='saved'?'Changes saved.':'Edit result'});ref.current?.home();expect(close).toHaveBeenCalledWith(outcome.expense==='saved');expect(client.save).toHaveBeenCalledOnce();
});
