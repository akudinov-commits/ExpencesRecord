import { Field, IconButton, TextInput } from '../../ui/components.js';
import { localDate, selectedDateLabel } from './draft.js';

function openDatePicker(input: HTMLInputElement) {
  try {
    if (input.showPicker) input.showPicker();
    else input.focus();
  } catch {
    input.focus();
  }
}

export function ExpenseDateField({ id = 'expense-date', date, clock, disabled, onChange, onToday }: {
  id?: string; date: string; clock: Date; disabled: boolean; onChange: (date: string) => void; onToday: () => void;
}) {
  return <Field id={id} label="Date">{control => <div className="expense-date-row">
    <div className={`expense-date-control u-date ${date < localDate(clock) ? 'u-date--past' : ''}`} data-disabled={disabled}>
      <span id={`${id}-display`}>{selectedDateLabel(date, clock)}</span><span aria-hidden="true">▾</span>
      <TextInput {...control} type="date" aria-describedby={`${id}-display`} disabled={disabled} value={date}
        onChange={event => onChange(event.target.value)} onClick={event => openDatePicker(event.currentTarget)}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDatePicker(event.currentTarget); } }} />
    </div>
    <IconButton label="Go to today" className="expense-date-today" disabled={disabled} onClick={onToday}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17" />
        <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    </IconButton>
  </div>}</Field>;
}
