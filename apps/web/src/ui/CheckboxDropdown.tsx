import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from './components.js';
import './CheckboxDropdown.css';
export type CheckboxOption = { value: string; label: string; icon?: ReactNode };
export function CheckboxDropdown({ label, options, selected, onChange, disabled = false }: { label: string; options: CheckboxOption[]; selected: string[]; onChange: (ids: string[]) => void; disabled?: boolean }) {
 const [open, setOpen] = useState(false); const root = useRef<HTMLDivElement>(null); const button = useRef<HTMLButtonElement>(null); const id = useId();
 if (disabled && open) setOpen(false);
 const known = selected.filter((value, index) => options.some(option => option.value === value) && selected.indexOf(value) === index);
 useEffect(() => { if (!open) return; const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); }; document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside); }, [open]);
 return <div className="checkbox-dropdown" ref={root} onBlur={event => { if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={event => { if (event.key === 'Escape' && open) { event.preventDefault(); setOpen(false); button.current?.focus(); } }}>
  <button ref={button} type="button" className="u-input checkbox-dropdown__trigger" disabled={disabled} aria-expanded={open && !disabled} aria-controls={open && !disabled ? id : undefined} onClick={() => setOpen(!open)}><span>{label} · {known.length} selected</span><span aria-hidden="true">▾</span></button>
  {open && !disabled && <div id={id} className="checkbox-dropdown__list" role="group" aria-label={label}><div className="checkbox-dropdown__options">{options.map(option => <label className="checkbox-dropdown__option" key={option.value}><input type="checkbox" checked={known.includes(option.value)} onChange={event => onChange(event.target.checked ? [...known, option.value] : known.filter(value => value !== option.value))}/>{option.icon}<span>{option.label}</span></label>)}</div><div className="checkbox-dropdown__footer"><Button variant="quiet" onClick={() => { setOpen(false); button.current?.focus({ preventScroll: true }); }}>Apply</Button></div></div>}
 </div>;
}
