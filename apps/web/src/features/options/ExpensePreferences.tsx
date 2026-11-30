import { useState } from 'react';
import type { ExpenseContext } from '../../api/expenses.js';
import { Button, Field, Notice, RadioGroup, Select } from '../../ui/components.js';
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
    return <ol className="u-stack">{value[field].map((id, index) => {
      const label = field === 'categories'
        ? context?.categories.find(item => item.id === id)?.label
        : context?.currencies.find(item => item.code === id)?.code;
      const name = label ?? `${id} (unavailable)`;
      return <li key={id}><span>{name}</span><div className="u-actions">
        <Button variant="quiet" disabled={index === 0} onClick={() => reorder(field, index, -1)} aria-label={`Move up ${name}`}>Move up</Button>
        <Button variant="quiet" disabled={index === value[field].length - 1} onClick={() => reorder(field, index, 1)} aria-label={`Move down ${name}`}>Move down</Button>
        <Button variant="quiet" onClick={() => onChange({ ...value, [field]: value[field].filter(item => item !== id) })} aria-label={`Remove ${name}`}>Remove</Button>
      </div></li>;
    })}</ol>;
  }
  const fixedAvailable = context?.currencies.some(item => item.code === value.fixed);
  return <div className="u-stack"><h3>Expense preferences</h3>
    <div><h4>Favorite categories</h4>{favorites('categories')}
      <Field id="favorite-category" label="Add favorite category">{control => <Select {...control} value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">Choose category</option>{context?.categories.filter(item => !value.categories.includes(item.id)).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </Select>}</Field>
      <Button disabled={!category || value.categories.length >= 128} onClick={() => {
        if (context?.categories.some(item => item.id === category) && !value.categories.includes(category)) {
          onChange({ ...value, categories: [...value.categories, category] }); setCategory('');
        }
      }}>Add category</Button>
    </div>
    <div><h4>Favorite currencies</h4>{favorites('currencies')}
      <Field id="favorite-currency" label="Add favorite currency">{control => <Select {...control} value={currency} onChange={event => setCurrency(event.target.value)}>
        <option value="">Choose currency</option>{context?.currencies.filter(item => !value.currencies.includes(item.code)).map(item => <option key={item.code}>{item.code}</option>)}
      </Select>}</Field>
      <Button disabled={!currency || value.currencies.length >= 128} onClick={() => {
        if (context?.currencies.some(item => item.code === currency) && !value.currencies.includes(currency)) {
          onChange({ ...value, currencies: [...value.currencies, currency] }); setCurrency('');
        }
      }}>Add currency</Button>
    </div>
    <RadioGroup label="Expense currency" name="currency-mode" value={value.mode} onChange={mode => {
      if (mode === 'remember' || mode === 'fixed' || mode === 'ask') onChange({ ...value, mode });
    }} options={[{ value: 'remember', label: 'Remember last used' }, { value: 'fixed', label: 'Always start with' }, { value: 'ask', label: 'Ask each time' }]} />
    {value.mode === 'fixed' && value.fixed && !fixedAvailable && <p className="u-help">{value.fixed} (unavailable)</p>}
    {value.mode === 'fixed' && <Field id="fixed-currency" label="Fixed currency">{control => <Select {...control} value={fixedAvailable ? value.fixed : ''} onChange={event => {
      const next = { ...value };
      if (event.target.value) next.fixed = event.target.value; else delete next.fixed;
      onChange(next);
    }}><option value="">Choose currency</option>{context?.currencies.map(item => <option key={item.code}>{item.code}</option>)}</Select>}</Field>}
    {temporary && <Notice>Expense preferences are temporary because they could not be saved on this device.</Notice>}
    <Button variant="secondary" onClick={onReset}>Reset expense preferences</Button>
  </div>;
}
