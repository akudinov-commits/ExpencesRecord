import { useEffect, useId, useRef, useState } from 'react';
import { Button, IconButton } from './components.js';

export interface NavigationAction { label: string; onSelect: () => void; separated?: boolean; disabled?: boolean; compact?: boolean; icon?: 'settings' | 'statistics' | 'overview' | 'exit' | 'info' }
export interface AppNavigationProps { onHome: () => void; homeCurrent?: boolean; disabled?: boolean; actions: NavigationAction[] }
export function AppNavigation({ onHome, homeCurrent = false, disabled = false, actions }: AppNavigationProps) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLElement>(null); const trigger = useRef<HTMLButtonElement>(null); const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    const dismiss = (event: PointerEvent) => { if (!container.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', dismiss); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape); };
  }, [open]);
  useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
  return <nav className="app-navigation" aria-label="Main navigation" ref={container}>
    <Button variant="quiet" className="app-navigation__home" aria-current={homeCurrent ? 'page' : undefined} disabled={disabled} onClick={() => { setOpen(false); onHome(); }}>Home</Button>
    <h1>ExpencesRecord</h1>
    <div className="app-navigation__options">
      <IconButton ref={trigger} label="Options" disabled={disabled} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => setOpen(!open)}><span aria-hidden="true">⋯</span></IconButton>
      {open && <div className="app-navigation__panel" id={panelId} ref={panel}>{actions.map(action => <Button key={action.label} variant="quiet" className={`app-navigation__action${action.separated ? ' app-navigation__action--separated' : ''}${action.compact ? ' app-navigation__action--compact' : ''}`} disabled={disabled || action.disabled} onClick={() => { setOpen(false); trigger.current?.focus(); action.onSelect(); }}>{action.icon && <span aria-hidden="true" className="app-navigation__action-icon">{action.icon === 'settings' ? '⚙︎' : action.icon === 'statistics' ? '▥' : action.icon === 'overview' ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg> : action.icon === 'info' ? 'ⓘ' : '→'}</span>}{action.label}</Button>)}</div>}
    </div>
  </nav>;
}
