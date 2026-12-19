import { CategoryPicker, CurrencyPicker } from '../../ui/pickers.js';
import { useState } from 'react';
import type { ExpenseContext } from '../../api/expenses.js';
import { Button, Field, IconButton, Notice } from '../../ui/components.js';
import './expensePreferences.css';
import type { Preferences } from './preferenceStorage.js';

interface Props {
  value: Preferences;
  context: ExpenseContext | null;
  temporary: boolean;
  onChange: (value: Preferences) => void;
  onReset: () => void;
}
export function ExpensePreferences({ value, context, temporary, onChange, onReset }: Props) {
  const [category, setCategory] = useState('');
  const [currency, setCurrency] = useState('');
  function reorder(field: 'categories' | 'currencies', index: number, delta: number) {
    const list = [...value[field]];
    const next = index + delta;
    const currentItem = list[index];
    const nextItem = list[next];
    if (currentItem === undefined || nextItem === undefined) return;
    list[index] = nextItem;
    list[next] = currentItem;
    onChange({ ...value, [field]: list });
  }
  function favorites(field: 'categories' | 'currencies') {
    return <ol className="preference-favorites" role="list">{value[field].map((id, index) => {
      const label = field === 'categories'
        ? context?.categories.find(item => item.id === id)?.label
        : context?.currencies.find(item => item.code === id)?.code;
      const name = label ?? `${id} (unavailable)`;
      return <li key={id} className="preference-favorite"><span className="preference-favorite__name">{name}</span><div className="preference-favorite__actions">
        <IconButton disabled={index === 0} onClick={() => reorder(field, index, -1)} label={`Move up ${name}`}><span aria-hidden="true">↑</span></IconButton>
        <IconButton disabled={index === value[field].length - 1} onClick={() => reorder(field, index, 1)} label={`Move down ${name}`}><span aria-hidden="true">↓</span></IconButton>
        <IconButton onClick={() => onChange({ ...value, [field]: value[field].filter(item => item !== id) })} label={`Remove ${name}`}><span aria-hidden="true">⊖</span></IconButton>
      </div></li>;
    })}</ol>;
  }
  const fixedAvailable = context?.currencies.some(item => item.code === value.fixed);
  return <div className="u-stack expense-preferences"><h3>Expense preferences</h3>
    <div><h4>Favorite categories</h4>{favorites('categories')}
      <div className="preference-picker"><CategoryPicker id="favorite-category" aria-label="Add favorite category" value={category} onValueChange={setCategory} options={[{value:'',label:'Choose category'},...(context?.categories.filter(item => !value.categories.includes(item.id)).map(item => ({value:item.id,label:item.label})) ?? [])]} />
      <Button aria-label="Add category" disabled={!category || value.categories.length >= 128} onClick={() => {
        if (context?.categories.some(item => item.id === category) && !value.categories.includes(category)) {
          onChange({ ...value, categories: [...value.categories, category] }); setCategory('');
        }
      }}>Add</Button></div>
    </div>
    <div><h4>Favorite currencies</h4>{favorites('currencies')}
      <div className="preference-picker"><CurrencyPicker id="favorite-currency" aria-label="Add favorite currency" value={currency} onValueChange={setCurrency} options={[{value:'',label:'Choose currency'},...(context?.currencies.filter(item => !value.currencies.includes(item.code)).map(item => ({value:item.code,label:item.code})) ?? [])]} />
      <Button aria-label="Add currency" disabled={!currency || value.currencies.length >= 128} onClick={() => {
        if (context?.currencies.some(item => item.code === currency) && !value.currencies.includes(currency)) {
          onChange({ ...value, currencies: [...value.currencies, currency] }); setCurrency('');
        }
      }}>Add</Button></div>
    </div>
    <fieldset className="u-radio-group preference-currency">
      <legend>Expense category</legend>
      <label><input type="radio" name="category-mode" value="remember" checked={value.categoryMode === 'remember'} onChange={() => onChange({ ...value, categoryMode: 'remember' })} />Remember last used</label>
      <label><input type="radio" name="category-mode" value="fixed" checked={value.categoryMode === 'fixed'} onChange={() => onChange({ ...value, categoryMode: 'fixed' })} />Always start with</label>
      {value.categoryMode === 'fixed' && <div className="preference-currency__fixed">
        {value.fixedCategory && !context?.categories.some(item => item.id === value.fixedCategory) && <p className="u-help">{value.fixedCategory} (unavailable)</p>}
        <Field id="fixed-category" label="Fixed category">{control => <CategoryPicker {...control} value={context?.categories.some(item => item.id === value.fixedCategory) ? value.fixedCategory : ''} onValueChange={id => {
          const next = { ...value };
          if (id) next.fixedCategory = id; else delete next.fixedCategory;
          onChange(next);
        }} options={[{value:'',label:'Choose category'},...(context?.categories.map(item => ({value:item.id,label:item.label})) ?? [])]} />}</Field>
      </div>}
      <label><input type="radio" name="category-mode" value="ask" checked={value.categoryMode === 'ask'} onChange={() => onChange({ ...value, categoryMode: 'ask' })} />Ask each time</label>
    </fieldset>
    <fieldset className="u-radio-group preference-currency">
      <legend>Expense currency</legend>
      <label><input type="radio" name="currency-mode" value="remember" checked={value.mode === 'remember'} onChange={() => onChange({ ...value, mode: 'remember' })} />Remember last used</label>
      <label><input type="radio" name="currency-mode" value="fixed" checked={value.mode === 'fixed'} onChange={() => onChange({ ...value, mode: 'fixed' })} />Always start with</label>
      {value.mode === 'fixed' && <div className="preference-currency__fixed">
        {value.fixed && !fixedAvailable && <p className="u-help">{value.fixed} (unavailable)</p>}
        <Field id="fixed-currency" label="Fixed currency">{control => <CurrencyPicker {...control} value={fixedAvailable ? value.fixed : ''} onValueChange={code => {
          const next = { ...value };
          if (code) next.fixed = code; else delete next.fixed;
          onChange(next);
        }} options={[{value:'',label:'Choose currency'},...(context?.currencies.map(item => ({value:item.code,label:item.code})) ?? [])]} />}</Field>
      </div>}
      <label><input type="radio" name="currency-mode" value="ask" checked={value.mode === 'ask'} onChange={() => onChange({ ...value, mode: 'ask' })} />Ask each time</label>
    </fieldset>
    {temporary && <Notice>Expense preferences are temporary because they could not be saved on this device.</Notice>}
    <Button variant="secondary" onClick={onReset}>Reset expense preferences</Button>
  </div>;
}
