import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { OverviewCell, OverviewResult } from '../../api/expense-overview.js';
import { CategoryIcon } from '../../ui/pickers.js';
import { displayAmount } from '../../ui/displayAmount.js';
import { Button, IconButton } from '../../ui/components.js';
import './ExpenseOverviewGrid.css';

type Details = { date: string; categoryId: string; label: string; currency: string; cell: OverviewCell; canAdd: boolean };
type Gesture = { key: string; pointer: number; x: number; y: number; moved: boolean };

export function ExpenseOverviewGrid({ result, selectedIds, today, date, disabled = false, onAdd }: { result: OverviewResult; selectedIds: string[]; today: string; date: string; disabled?: boolean; onAdd: (target: { date: string; categoryId: string }) => void }) {
 const [details, setDetails] = useState<Details | null>(null);
 const scroll = useRef<HTMLDivElement>(null); const selectedRow = useRef<HTMLTableRowElement>(null);
 const dialog = useRef<HTMLDialogElement>(null); const dialogTitle = useRef<HTMLElement>(null); const origin = useRef<HTMLButtonElement | null>(null);
 const gesture = useRef<Gesture | null>(null); const last = useRef<{ key: string; time: number } | null>(null);
 const pointerClick = useRef<{ target: HTMLButtonElement; time: number; ready: boolean } | null>(null);
 const selectionKey = selectedIds.join('\u0000');
 const resetGesture = () => { gesture.current = null; last.current = null; if (pointerClick.current) pointerClick.current.ready = false; };
 function closeDetails() { if (dialog.current?.open && typeof dialog.current.close === 'function') dialog.current.close(); setDetails(null); resetGesture(); origin.current?.focus({ preventScroll: true }); origin.current = null; }
 useEffect(() => { setDetails(null); origin.current = null; resetGesture(); pointerClick.current = null; }, [result, date, selectionKey, disabled]);
 useEffect(() => {
  const node = dialog.current;
  if (!node || !details) return;
  if (typeof node.showModal === 'function') node.showModal(); else node.setAttribute('open', '');
  dialogTitle.current?.focus({ preventScroll: true });
  return () => { if (node.open && typeof node.close === 'function') node.close(); else node.removeAttribute('open'); };
 }, [details]);
 useEffect(() => {
  const container = scroll.current, row = selectedRow.current; if (!container || !row) return;
  const bounds = container.getBoundingClientRect(), target = row.getBoundingClientRect();
  const top = bounds.top + (container.querySelector('thead')?.getBoundingClientRect().height ?? 0);
  const bottom = bounds.bottom - (container.querySelector('tfoot')?.getBoundingClientRect().height ?? 0);
  if (target.top < top) container.scrollTop += target.top - top; else if (target.bottom > bottom) container.scrollTop += target.bottom - bottom;
 }, [date, result.month]);
 const columns = selectedIds.flatMap(id => { const index = result.categories.findIndex(c => c.id === id); return index < 0 ? [] : [{ category: result.categories[index]!, index }]; });
 function down(event: PointerEvent<HTMLButtonElement>, key: string) {
  pointerClick.current = { target: event.currentTarget, time: Date.now(), ready: false };
  if (details || event.button !== 0 || event.isPrimary === false || (gesture.current && gesture.current.pointer !== event.pointerId)) { resetGesture(); return; }
  if (last.current?.key !== key) last.current = null;
  gesture.current = { key, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
 }
 function move(event: PointerEvent<HTMLButtonElement>) {
  const current = gesture.current;
  if (current && (current.pointer !== event.pointerId || Math.hypot(event.clientX - current.x, event.clientY - current.y) > 12)) { current.moved = true; last.current = null; }
 }
 function up(event: PointerEvent<HTMLButtonElement>, key: string) {
  const current = gesture.current; gesture.current = null;
  if (!current || current.pointer !== event.pointerId || current.key !== key || current.moved || Math.hypot(event.clientX - current.x, event.clientY - current.y) > 12) { resetGesture(); return; }
  const now = Date.now();
  if (last.current?.key === key && now - last.current.time <= 550) { if (pointerClick.current) pointerClick.current.ready = true; last.current = null; }
  else last.current = { key, time: now };
 }
 function activate(event: React.MouseEvent<HTMLButtonElement>, selected: Details) {
  const previous = pointerClick.current; pointerClick.current = null;
  if (details) return;
  if (previous?.target === event.currentTarget && Date.now() - previous.time <= 1000) {
   if (!previous.ready) return;
  } else if (event.detail !== 0) return;
  resetGesture(); origin.current = event.currentTarget; setDetails(selected);
 }
 return <div className="overview-grid" role="region" aria-label="Month view" ref={scroll} onScroll={resetGesture} onPointerDownCapture={event => { if (!(event.target as HTMLElement).closest('.overview-grid__amount, dialog')) resetGesture(); }}>
  <table>
   <thead><tr><th scope="col" className="overview-grid__corner">Date</th>{columns.map(({ category }) => <th scope="col" key={category.id}><CategoryIcon value={category.id}/><span>{category.label}</span><span>{category.currency}</span></th>)}</tr></thead>
   <tbody>{result.rows.map(row => <tr key={row.date} ref={row.date === date ? selectedRow : undefined} className={[row.date === today ? 'overview-grid__today' : '', [0, 6].includes(new Date(row.date + 'T00:00:00Z').getUTCDay()) ? 'overview-grid__weekend' : ''].filter(Boolean).join(' ') || undefined}>
    <th scope="row" className="overview-grid__date">{row.date === today && <span>Today</span>}{row.date.slice(8)} {new Date(row.date + 'T00:00:00Z').toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' })}</th>
    {columns.map(({ category, index }) => {
     const cell = row.cells[index]; const text = cell?.status === 'recorded' ? displayAmount(cell.amount) : cell?.status === 'empty' ? '—' : 'Unavailable';
     const selected: Details | null = cell && row.mapped && !disabled ? { date: row.date, categoryId: category.id, label: category.label, currency: category.currency, cell, canAdd: row.date <= today && cell.status !== 'unavailable' } : null;
     const key = `${row.date}:${category.id}`;
     return <td key={category.id} className={selected ? 'overview-grid__target-cell' : undefined}>{selected ? <button type="button" className="overview-grid__amount" aria-label={`${category.label} ${row.date}: ${text}${cell?.comments?.length ? ', has comments' : ''}`} onPointerDown={event => down(event, key)} onPointerMove={move} onPointerUp={event => up(event, key)} onPointerCancel={resetGesture} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') pointerClick.current = null; }} onClick={event => activate(event, selected)}>{text}{!!cell?.comments?.length && <span className="overview-grid__comment" aria-hidden="true"/>}</button> : text}</td>;
    })}
   </tr>)}</tbody>
   <tfoot><tr><th scope="row" className="overview-grid__corner">Total</th>{columns.map(({ category, index }) => { const total = result.totals[index]; return <td key={category.id}>{total?.status === 'available' ? `${displayAmount(total.amount)} ${total.currency}` : 'Unavailable'}</td>; })}</tr></tfoot>
  </table>
  {details && <dialog ref={dialog} className="overview-grid__viewer" aria-label={`Details ${details.label} ${details.date}`} onCancel={event => { event.preventDefault(); closeDetails(); }} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); closeDetails(); } }}>
   <div className="overview-grid__viewer-header"><strong ref={dialogTitle} tabIndex={-1} className="overview-grid__viewer-title">{details.label} · {details.date}</strong><IconButton className="overview-grid__viewer-close" label="Close" onClick={closeDetails}><span aria-hidden="true">×</span></IconButton></div>
   <p>{details.cell.status === 'recorded' ? `${displayAmount(details.cell.amount)} ${details.currency}` : details.cell.status === 'empty' ? 'Empty' : 'Unavailable'}</p>
   <div className="overview-grid__viewer-text">{details.cell.comments?.map((comment, index) => <p key={index}>{comment}</p>)}</div>
   {details.canAdd && <Button variant="quiet" className="overview-grid__viewer-add" onClick={() => { const target = { date: details.date, categoryId: details.categoryId }; closeDetails(); onAdd(target); }}><span aria-hidden="true">+</span> Add</Button>}
  </dialog>}
 </div>;
}
