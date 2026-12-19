import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import './pickers.css';

export type PickerChoice = { value: string; label: string };
type Props = { id?: string; 'aria-label'?: string; 'aria-describedby'?: string | undefined; 'aria-invalid'?: boolean | undefined; value: string | undefined; disabled?: boolean; options: PickerChoice[]; onValueChange: (value: string) => void };
const paths: Record<string,string> = {
 'category-d':'M4 20l8-8m-5 9-3-3m7-8 2-2 5 5-2 2zM14 7l3-3 3 3-3 3', 'category-e':'M12 20c-2-2-5-2-9-2V5c4 0 7 0 9 2m0 13c2-2 5-2 9-2V5c-4 0-7 0-9 2zm0-13v13', 'category-f':'M4 7c5-4 11-4 16 0l-8 14zM8 6l1 3m6-3-1 3M10 12h.1m4 2h.1', utilities:'M8 3v5m8-5v5M6 8h12v3a6 6 0 01-6 6v4m0-4a6 6 0 01-6-6z', supermarket:'M2 3h2l2.7 12.3c.2 1 1 1.7 2 1.7H19M5 6h16l-2 8H6.5M9 8v4m4-4v4m5-4-.5 4M8 20a1 1 0 1 0 2 0 1 1 0 1 0-2 0M16 20a1 1 0 1 0 2 0 1 1 0 1 0-2 0', groceries:'M2 3h2l2.7 12.3c.2 1 1 1.7 2 1.7H19M5 6h16l-2 8H6.5M9 8v4m4-4v4m5-4-.5 4M8 20a1 1 0 1 0 2 0 1 1 0 1 0-2 0M16 20a1 1 0 1 0 2 0 1 1 0 1 0-2 0', 'category-i':'M7 3h10v18H7zM7 8h10M10 3v5m4-5v5M9 15h6', 'category-j':'M3 9c5-5 13-5 18 0M6 12c3-3 9-3 12 0M9 15c2-2 4-2 6 0M12 19h.1', 'category-k':'M8 7a2 2 0 11-2-2 2 2 0 012 2zm10 0a2 2 0 11-2-2 2 2 0 012 2zM7 10a5 5 0 0110 0v2a5 5 0 01-10 0zm-2 9c0-3 3-4 7-4s7 1 7 4v2H5zm5-8h.1m4 0h.1', 'category-l':'M5 8h14l1 13H4zM9 8V6a3 3 0 016 0v2', 'category-m':'M12 21V11m0 4C6 15 4 12 4 8c5 0 8 2 8 7zm0-3c0-5 3-8 8-8 0 5-3 8-8 8z', 'category-n':'M7 3h10l-1 6a4 4 0 01-8 0zm5 10v7m-4 1h8', 'category-o':'M3 16v-3l3-1 2.5-4H15l3.5 4 2.5 1v3h-1.5M15.5 16h-6M5.5 16H3M5.5 16a2 2 0 104 0 2 2 0 10-4 0M15.5 16a2 2 0 104 0 2 2 0 10-4 0M6 12h12.5M12 8v4', 'category-p':'M2 9l10-5 10 5-10 5zm4 2v5c4 3 8 3 12 0v-5m3-1v6', 'category-q':'M4 20l8-8m-1-2 3-3 3 3-3 3zm3-3 2-3 4 1-3 3', 'category-r':'M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4zm12 0v2m0 3v1m0 2v2', electronics:'M7 3h10v18H7zM10 5h4m-3 14h2', 'category-t':'M12 2C13 2 13.5 3.5 13.5 5.5V8L21 13v2l-7.5-2.5V17l2.5 2v2l-4-1.2L8 21v-2l2.5-2v-4.5L3 15v-2l7.5-5V5.5C10.5 3.5 11 2 12 2z', 'category-u':'M3 5c3-2 6-2 9 0v6c0 4-2 6-4 7-3-1-5-3-5-7zm9 2c3-2 6-2 9 0v6c0 4-2 6-4 7-3-1-5-3-5-7M6 9h.1m3 0h.1m6 2h.1m3 0h.1M6 13q2 2 4 0m5 4q2-2 4 0', 'category-v':'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', 'category-w':'M3 12c4-6 10-7 15-3l3-2v10l-3-2c-5 4-11 3-15-3zm10-2h.1', 'category-x':'M3 16v-3l3-1 2.5-4H15l3.5 4 2.5 1v3h-1.5M15.5 16h-6M5.5 16H3M5.5 16a2 2 0 104 0 2 2 0 10-4 0M15.5 16a2 2 0 104 0 2 2 0 10-4 0M6 12h12.5M12 8v4M10 8V5h4v3', 'kiev-uah':'M12 21s-6-6-6-11a6 6 0 1112 0c0 5-6 11-6 11zm0-8a3 3 0 100-6 3 3 0 000 6z', 'category-aa':'M5 12V8a3 3 0 013-3h8a3 3 0 013 3v4m-14 0a2 2 0 00-2 2v4h18v-4a2 2 0 00-2-2v3H5zm1 6v2m12-2v2', 'category-ab':'M3 9v6m3-8v10m0-5h12m0-5v10m3-8v6', 'category-ac':'M21 12a9 9 0 11-18 0 9 9 0 0118 0zM8 12h.1m4 0h.1m4 0h.1'
};
function Icon({kind,value}:{kind:'category'|'currency';value:string | undefined}) {
 if(kind==='currency') {
  const flags:Record<string, ReactNode>={
   KZT:<><rect width="24" height="16" fill="#00a8bf"/><circle cx="12" cy="7" r="3" fill="#f6d337"/><path d="M7 12h10" stroke="#f6d337"/></>,
   CHF:<><rect width="24" height="16" fill="#da291c"/><path d="M12 3v10M7 8h10" stroke="white" strokeWidth="3"/></>,
   EUR:<><rect width="24" height="16" fill="#164194"/><circle cx="12" cy="8" r="4" fill="none" stroke="#ffdb00" strokeWidth="2" strokeDasharray="1 2"/></>,
   USD:<><rect width="24" height="16" fill="#fff"/><path d="M0 1h24M0 5h24M0 9h24M0 13h24" stroke="#b22234" strokeWidth="2"/><rect width="10" height="8" fill="#3c3b6e"/></>,
   UAH:<><rect width="24" height="8" fill="#0057b7"/><rect y="8" width="24" height="8" fill="#ffd700"/></>,
   AED:<><rect width="24" height="16" fill="#fff"/><rect width="24" height="5" fill="#009639"/><rect y="11" width="24" height="5" fill="#111"/><rect width="6" height="16" fill="#ef3340"/></>,
   RSD:<><rect width="24" height="6" fill="#c6363c"/><rect y="6" width="24" height="5" fill="#0c4076"/><rect y="11" width="24" height="5" fill="#fff"/></>,
   GBP:<><rect width="24" height="16" fill="#17468f"/><path d="M0 0l24 16M24 0L0 16" stroke="white" strokeWidth="4"/><path d="M0 8h24M12 0v16" stroke="white" strokeWidth="5"/><path d="M0 8h24M12 0v16" stroke="#cf142b" strokeWidth="2"/></>,
   JPY:<><rect width="24" height="16" fill="white"/><circle cx="12" cy="8" r="4" fill="#bc002d"/></>
  }; const flag=value ? flags[value] : undefined;
  return flag ? <svg className="picker-icon" aria-hidden="true" viewBox="0 0 24 16">{flag}</svg> : <svg className="picker-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>;
 }
 return <svg className="picker-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[value ?? ''] ?? 'M3 4h9l9 9-8 8-10-10zm4 4h.1'} /></svg>;
}
export function CategoryIcon({ value }: { value: string | undefined }) { return <Icon kind="category" value={value}/>; }
function Picker({ kind, value, disabled, onValueChange, options, ...props }: Props & { kind: 'category' | 'currency' }) {
 const search = useRef({ text: '', time: 0 });
 const id = useId();
 const root = useRef<HTMLDivElement>(null);
 const button = useRef<HTMLButtonElement>(null);
 const [open, setOpen] = useState(false);
 const [active, setActive] = useState(0);
 const selected = options.findIndex(item => item.value === value);
 const chosen = options[selected];

 useEffect(() => {
  if (!open) return;
  const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
  document.addEventListener('pointerdown', outside);
  return () => document.removeEventListener('pointerdown', outside);
 }, [open]);
 useEffect(() => {
  if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView?.({ block: 'nearest' });
 }, [open, active, id]);
 function show() { setActive(Math.max(0, selected)); setOpen(true); }
 function commit(index: number) {
  if (button.current?.matches(':disabled')) { setOpen(false); return; }
  const item = options[index];
  if (item) onValueChange(item.value);
  setOpen(false);
  button.current?.focus();
 }
 function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
  const { key } = event;
  if (key === 'Escape' && open) { event.preventDefault(); setOpen(false); }
  else if (key === 'ArrowDown' || key === 'ArrowUp') {
   event.preventDefault();
   if (!open) show();
   else setActive(current => Math.max(0, Math.min(options.length - 1, current + (key === 'ArrowDown' ? 1 : -1))));
  } else if (key === 'Home' || key === 'End') {
   event.preventDefault(); setActive(key === 'Home' ? 0 : options.length - 1); setOpen(true);
  } else if (key === 'Enter' || key === ' ') {
   event.preventDefault(); if (open) commit(active); else show();
  } else if (key === 'Tab' && open) commit(active);
  else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
   event.preventDefault();
   const now = Date.now();
   const text = (now - search.current.time < 700 ? search.current.text : '') + key.toLocaleLowerCase();
   search.current = { text, time: now };
   let index = options.findIndex(item => item.label.toLocaleLowerCase().startsWith(text));
   if (index < 0 && text.length > 1) {
    search.current.text = key.toLocaleLowerCase();
    index = options.findIndex(item => item.label.toLocaleLowerCase().startsWith(search.current.text));
   }
   if (index >= 0) { setActive(index); setOpen(true); }
  }
 }
 return <div className="picker" ref={root}>
  <button {...props} id={props.id ?? `${id}-button`} ref={button} type="button" className="u-input picker__button" data-value={value}
   role="combobox" aria-expanded={open} aria-controls={open ? id : undefined} aria-activedescendant={open ? `${id}-${active}` : undefined}
   aria-haspopup="listbox" disabled={disabled} onBlur={event => { if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false); }}
   onClick={() => open ? setOpen(false) : show()} onKeyDown={keyDown}>
   {kind === 'category' ? <CategoryIcon value={value}/> : <Icon kind="currency" value={value}/>}<span className="picker__label">{chosen?.label ?? ''}</span><span aria-hidden="true">▾</span>
  </button>
  {open && <div role="listbox" id={id} aria-labelledby={props.id ?? `${id}-button`} className="picker__list">
   {options.map((item, index) => <div id={`${id}-${index}`} key={item.value} role="option" data-value={item.value} aria-selected={index === active}
    className={`picker__option ${index === active ? 'picker__option--active' : ''}`}
    onPointerMove={event => { if (event.pointerType === 'mouse') setActive(index); }} onClick={() => commit(index)}>
    {kind === 'category' ? <CategoryIcon value={item.value}/> : <Icon kind="currency" value={item.value}/>}<span>{item.label}</span>
   </div>)}
  </div>}
 </div>;
}
export function CategoryPicker(props: Props) { return <Picker {...props} kind="category"/>; }
export function CurrencyPicker(props: Props) { return <Picker {...props} kind="currency"/>; }
