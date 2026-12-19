import { ExpenseOverview } from '../features/overview/ExpenseOverview.js';
import type { OverviewResult } from '../api/expense-overview.js';
import { CategoryPicker, CurrencyPicker } from './pickers.js';
import { useState } from 'react';
import { Button, Card, Field, IconButton, Notice, RadioGroup, Select, Status, TextArea, TextInput } from './components.js';
import { AppNavigation } from './AppNavigation.js';
const galleryOverview: OverviewResult = { month: '2026-12', categories: [{ id: 'supermarket', label: 'Supermarket', currency: 'KZT' }, { id: 'electronics', label: 'Electronics', currency: 'KZT' }, { id: 'category-x', label: 'Taxi', currency: 'KZT' }], rows: Array.from({ length: 31 }, (_, i) => ({ date: `2026-12-${String(i + 1).padStart(2, '0')}`, mapped: true, cells: [{ status: 'recorded' as const, amount: (i + 1) * 1250 }, { status: 'empty' as const }, { status: 'recorded' as const, amount: i * 50 }] })), totals: [{ status: 'available', amount: 145950, currency: 'KZT' }, { status: 'available', amount: 50000, currency: 'KZT' }, { status: 'unavailable' }] };
const galleryNow = () => new Date(2026, 11, 19, 12);
const galleryFavorites = ['supermarket', 'electronics', 'category-x'];
const galleryRead = async (month: string) => month === galleryOverview.month ? { state: 'ok' as const, value: galleryOverview } : { state: 'error' as const, code: 'month_not_configured' as const };
export function Gallery() {
  const [theme, setTheme] = useState('light');
  const [text, setText] = useState('Synthetic example');
  const [category, setCategory] = useState('supermarket');
  const [currency, setCurrency] = useState('KZT');
  return <main className="u-surface gallery" aria-label="Component gallery" data-theme={theme}>
    <h1>Component gallery</h1><p>Apple-inspired · synthetic examples</p>
    <AppNavigation homeCurrent onHome={() => {}} actions={[{ label: 'Settings', icon: 'settings', onSelect: () => {} }, { label: 'Sign out', icon: 'exit', separated: true, onSelect: () => {} }]} />
    <RadioGroup label="Appearance" name="gallery-appearance" value={theme} onChange={setTheme} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
    <Card className="u-stack"><h2>Fields</h2>
      <Field id="example" label="Example label" help="Editable sample">{control => <TextInput {...control} value={text} onChange={event => setText(event.target.value)} />}</Field>
      <Field id="invalid" label="Invalid field" error="Enter a positive amount">{control => <TextInput {...control} defaultValue="0" />}</Field>
      <Field id="disabled" label="Disabled field">{control => <TextInput {...control} value="Unavailable" disabled />}</Field>
      <Field id="select" label="Example selection">{control => <Select {...control} defaultValue="one"><option value="one">First choice</option><option value="two">Second choice</option></Select>}</Field>
      <Field id="gallery-category" label="Category">{control => <CategoryPicker {...control} value={category} onValueChange={setCategory} options={[{value:'supermarket',label:'Supermarket'},{value:'category-t',label:'Travel'},{value:'category-o',label:'Car'},{value:'category-x',label:'Taxi'},{value:'unknown',label:'Other'}]} />}</Field>
      <div className="expense-amount-row"><Field id="gallery-amount" label="Amount">{control=><TextInput {...control} value="5" readOnly />}</Field><Field id="gallery-currency" label="Currency">{control=><CurrencyPicker {...control} value={currency} onValueChange={setCurrency} options={['KZT','CHF','AED','JPY','ZZZ'].map(code=>({value:code,label:code}))} />}</Field></div>
      <Field id="comment" label="Example comment">{control => <TextArea {...control} defaultValue="Safe multiline text" />}</Field>
    </Card>
    <div className="u-actions"><Button>Primary action</Button><Button variant="secondary">Secondary action</Button><Button variant="quiet">Back</Button><IconButton label="Options"><span aria-hidden="true">⚙</span></IconButton><Button loading>Saving…</Button></div>
    <span className="u-date">Today · Fri, 27 Nov 2026</span><span className="u-date u-date--past">Past date · Wed, 25 Nov 2026</span>
    <p className="u-help">Nov 2026 · 12,500.00 KZT already recorded</p>
    <Notice>Information with a dismiss action.</Notice><Notice tone="warning">An existing entry needs review. Long messages wrap within the available width and leave the close target accessible.</Notice><Notice tone="error">An example error.</Notice><Notice tone="success">A confirmed result.</Notice>
    <Card><h2>Synthetic expense overview</h2><ExpenseOverview active favoriteIds={galleryFavorites} now={galleryNow} readMonth={galleryRead} onAdd={() => {}}/></Card>
    <Status>{text}</Status>
  </main>;
}
