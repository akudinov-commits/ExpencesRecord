import { useState } from 'react';
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
type ButtonProps = ComponentProps<'button'> & { loading?: boolean; variant?: 'primary' | 'secondary' | 'quiet' };
export function Button({ loading = false, variant = 'primary', disabled, type = 'button', className = '', ...props }: ButtonProps) {
  return <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={`u-button u-button--${variant} ${className}`} />;
}
export function IconButton({ label, children, className = '', ...props }: ComponentProps<'button'> & { label: string }) {
  return <Button {...props} variant="quiet" aria-label={label} className={`u-icon-button ${className}`}>{children}</Button>;
}
export interface FieldControl { id: string; 'aria-describedby'?: string | undefined; 'aria-invalid'?: boolean | undefined }
export function Field({ id, label, help, error, occurrence, children }: { id: string; label: string; help?: string; error?: string; occurrence?: unknown; children: (control: FieldControl) => ReactNode }) {
  const [dismissed, setDismissed] = useState<{error:string; occurrence:unknown} | null>(null);
  const shown = !!error && !(dismissed?.error === error && dismissed.occurrence === occurrence);
  const description = [help && `${id}-help`, shown && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return <div className="u-field"><label htmlFor={id}>{label}</label>{children({ id, 'aria-describedby': description, 'aria-invalid': !!error || undefined })}
    {help && <p className="u-help" id={`${id}-help`}>{help}</p>}{shown && <div className="u-message"><p className="u-error" id={`${id}-error`}>{error}</p><Dismiss focusId={id} onClick={() => { if(error) setDismissed({error, occurrence}); }} /></div>}</div>;
}
export function TextInput({ className = '', ...props }: ComponentProps<'input'>) { return <input {...props} className={`u-input ${className}`} />; }
export function Select({ className = '', ...props }: ComponentProps<'select'>) { return <select {...props} className={`u-input ${className}`} />; }
export function TextArea({ className = '', ...props }: ComponentProps<'textarea'>) { return <textarea {...props} className={`u-input ${className}`} />; }
export function RadioGroup({ label, name, value, options, disabled, onChange }: { label: string; name: string; value: string; options: { value: string; label: string }[]; disabled?: boolean; onChange: (value: string) => void }) {
  return <fieldset className="u-radio-group" disabled={disabled}><legend>{label}</legend>{options.map(option => <label key={option.value}>
    <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />{option.label}</label>)}</fieldset>;
}
export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} className={`u-card ${className}`} />; }
function Dismiss({onClick,focusId}:{onClick:()=>void;focusId?:string}) { return <IconButton label="Dismiss message" className="u-message__dismiss" onClick={event=>{const container=event.currentTarget.closest('section,form,main'); const target=focusId?document.getElementById(focusId):container?.querySelector<HTMLElement>('h2[tabindex], button:not(:disabled):not(.u-message__dismiss), a'); const keyboard=event.detail===0; onClick(); if(keyboard)target?.focus();}}><span aria-hidden="true">×</span></IconButton>; }
export function Notice({ tone = 'info', children, onDismiss, occurrence }: { tone?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode; onDismiss?:()=>void; occurrence?:unknown }) { const [hidden,setHidden]=useState<{value:unknown}|null>(null); if(hidden && hidden.value === (occurrence ?? children))return null; return <div className={`u-notice u-notice--${tone} u-message`}><div role={tone === 'error' ? 'alert' : undefined}>{children}</div><Dismiss onClick={()=>{setHidden({value:occurrence ?? children});onDismiss?.();}} /></div>; }
export function Status({ children, busy = false }: { children: ReactNode; busy?: boolean }) { const [hidden,setHidden]=useState(false); if(hidden)return null; return <div className="u-message"><p role="status" aria-live="polite" aria-busy={busy} className="u-status">{children}</p><Dismiss onClick={()=>setHidden(true)} /></div>; }

export function FloatingSaveFeedback({state,label: savedLabel = 'Expense saved.'}: {state: 'checking'|'saving'|'saved'|'saved-comment'|null;label?:string}) {
  if (!state) return null;
  const label = state === 'checking' ? 'Checking expense…' : state === 'saving' ? 'Saving…' : state === 'saved-comment' ? 'Expense saved. Comment added.' : savedLabel;
  return <div className="u-save-feedback" role="status" aria-live="polite" aria-label={label}><span className={state.startsWith('saved') ? 'u-save-feedback__check' : 'u-save-feedback__spinner'} aria-hidden="true">{state.startsWith('saved') ? '✓' : ''}</span></div>;
}
