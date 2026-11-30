import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { Button, Field, IconButton, Notice, RadioGroup, Status, TextInput } from '../../src/ui/components.js';

test('a loading action is announced and cannot dispatch again', () => {
  const click = vi.fn();
  render(<Button loading onClick={click}>Saving…</Button>);
  const button = screen.getByRole('button', { name: 'Saving…' });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute('aria-busy', 'true');
  fireEvent.click(button); expect(click).not.toHaveBeenCalled();
});
test('ordinary actions do not implicitly submit an enclosing form', () => {
  const submit = vi.fn((event) => event.preventDefault());
  render(<form onSubmit={submit}><Button>Add amount</Button></form>);
  fireEvent.click(screen.getByRole('button')); expect(submit).not.toHaveBeenCalled();
});
test('icon actions have an accessible name and native disabled semantics', () => {
  const click = vi.fn(); render(<IconButton label="Options" disabled onClick={click}><span aria-hidden>⚙</span></IconButton>);
  const button = screen.getByRole('button', { name: 'Options' });
  fireEvent.click(button); expect(click).not.toHaveBeenCalled();
});
test('field labels, help and validation errors describe the control', () => {
  render(<Field id="amount" label="Amount" help="Use a decimal" error="Enter a positive amount">{control => <TextInput {...control} />}</Field>);
  const input = screen.getByRole('textbox', { name: 'Amount' });
  expect(input).toHaveAccessibleDescription('Use a decimal Enter a positive amount');
  expect(input).toHaveAttribute('aria-invalid', 'true');
});
test('native appearance choices expose checked state and report a deliberate selection', () => {
  const change = vi.fn();
  render(<RadioGroup label="Appearance" name="appearance" value="light" onChange={change} options={[{value:'light',label:'Light'},{value:'dark',label:'Dark'}]} />);
  expect(screen.getByRole('group', { name: 'Appearance' })).toBeVisible();
  expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();
  fireEvent.click(screen.getByRole('radio', { name: 'Dark' })); expect(change).toHaveBeenCalledWith('dark');
});
test('errors announce an alert while informative content is not forced into an alert', () => {
  render(<><Notice tone="error">Could not load</Notice><Notice tone="info">Read only information</Notice></>);
  expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
  expect(screen.getByText('Read only information')).not.toHaveAttribute('role', 'alert');
});
test('loading status is polite and exposes its busy state', () => {
  render(<Status busy>Loading categories…</Status>);
  expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
});

test('feedback and field validation dismiss independently without clearing invalid state or submitting',()=>{
 const submit=vi.fn((event)=>event.preventDefault());render(<form onSubmit={submit}><Notice tone="error">Problem</Notice><Status busy>Loading</Status><Field id="x" label="Amount" help="Help" error="Required">{control=><TextInput {...control}/>}</Field></form>);
 const buttons=screen.getAllByRole('button',{name:'Dismiss message'});expect(buttons).toHaveLength(3);fireEvent.click(buttons[0]!);expect(screen.queryByText('Problem')).not.toBeInTheDocument();expect(screen.getByText('Loading')).toBeVisible();fireEvent.click(screen.getAllByRole('button',{name:'Dismiss message'})[1]!);expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid','true');expect(screen.getByLabelText('Amount')).toHaveAccessibleDescription('Help');expect(submit).not.toHaveBeenCalled();
});

test('a repeated identical validation occurrence reappears after dismissal',async()=>{
 const {ExpenseScreen}=await import('../../src/features/expenses/ExpenseScreen.js');const {expenseClient,today}=await import('../support/expenses.js');render(<ExpenseScreen client={expenseClient()} csrfToken="csrf" now={today}/>);await screen.findByRole('option',{name:'Supermarket'});fireEvent.click(screen.getByRole('button',{name:'Submit'}));expect(screen.getByText('Enter an amount.')).toBeVisible();fireEvent.click(screen.getByText('Enter an amount.').parentElement!.querySelector('button')!);expect(screen.queryByText('Enter an amount.')).not.toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Submit'}));expect(screen.getByText('Enter an amount.')).toBeVisible();
});

test('unavailable recorded amount is dismissible while surrounding form remains usable',async()=>{
 const {ExpenseScreen}=await import('../../src/features/expenses/ExpenseScreen.js');const {expenseClient,today,context}=await import('../support/expenses.js');const client=expenseClient();client.context.mockResolvedValue({state:'ok',value:{...context,categories:[{...context.categories[0]!,recordedExpense:{date:context.date,status:'unavailable'}},context.categories[1]!]}});render(<ExpenseScreen client={client} csrfToken="csrf" now={today}/>);await screen.findByRole('option',{name:'Supermarket'});fireEvent.change(screen.getByLabelText('Category'),{target:{value:'groceries'}});const message=screen.getByText('Recorded amount unavailable.');expect(message.parentElement!.parentElement!.querySelector('button[aria-label="Dismiss message"]')).not.toBeNull();
});

test('unavailable monthly total feedback can be dismissed',async()=>{
 const {ExpenseScreen}=await import('../../src/features/expenses/ExpenseScreen.js');const {expenseClient,today,context}=await import('../support/expenses.js');const client=expenseClient();client.context.mockResolvedValue({state:'ok',value:{...context,categories:context.categories.map(category=>({id:category.id,label:category.label}))}});render(<ExpenseScreen client={client} csrfToken="csrf" now={today}/>);await screen.findByRole('option',{name:'Supermarket'});fireEvent.change(screen.getByLabelText('Category'),{target:{value:'groceries'}});const message=screen.getByText(/Monthly total unavailable/);expect(message.closest('.u-message')?.querySelector('button[aria-label="Dismiss message"]')).toBeInTheDocument();
});
