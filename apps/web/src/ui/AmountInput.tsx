import { useLayoutEffect, useRef, useState } from 'react';
import type { ComponentProps, KeyboardEvent } from 'react';
import { TextInput } from './components.js';

function ungroup(value: string) {
  const separator = value.search(/[.,]/);
  const integer = separator < 0 ? value : value.slice(0, separator);
  return integer.replace(/[ \u00a0\u202f]/g, '') + (separator < 0 ? '' : value.slice(separator));
}
function group(value: string) {
  const separator = value.search(/[.,]/);
  const integer = separator < 0 ? value : value.slice(0, separator);
  const fraction = separator < 0 ? '' : value.slice(separator);
  if (!/^\d+$/.test(integer)) return integer + fraction;
  const groups: string[] = [];
  const firstLength = integer.length % 3 || 3;
  groups.push(integer.slice(0, firstLength));
  for (let start = firstLength; start < integer.length; start += 3) groups.push(integer.slice(start, start + 3));
  return groups.join(' ') + fraction;
}
function displayPosition(value: string, plainPosition: number) {
  let position = 0, count = 0;
  const separator = value.search(/[.,]/);
  while (position < value.length && count < plainPosition) {
    if (value[position] !== ' ' || (separator >= 0 && position > separator)) count++;
    position++;
  }
  return position;
}
type Props = Omit<ComponentProps<'input'>, 'value' | 'onChange'> & { value: string; onChange: (value: string) => void };
export function AmountInput({ value, onChange, onKeyDown, ...props }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const selection = useRef<number | null>(null);
  const [revision, setRevision] = useState(0);
  const displayed = group(value);
  useLayoutEffect(() => {
    const input = ref.current;
    if (selection.current !== null && input && input === document.activeElement) {
      const position = displayPosition(displayed, selection.current);
      input.setSelectionRange(position, position);
    }
    selection.current = null;
  }, [displayed, revision]);
  function update(raw: string, position: number) {
    selection.current = ungroup(raw.slice(0, position)).length;
    onChange(ungroup(raw));
    setRevision(n => n + 1);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'Backspace' && event.key !== 'Delete')) return;
    const input = event.currentTarget, start = input.selectionStart, end = input.selectionEnd;
    if (start === null || end !== start) return;
    const space = event.key === 'Backspace' ? start - 1 : start;
    const separator = input.value.search(/[.,]/);
    if (input.value[space] !== ' ' || (separator >= 0 && space > separator)) return;
    const digit = event.key === 'Backspace' ? space - 1 : space + 1;
    if (digit < 0 || digit >= input.value.length) return;
    event.preventDefault();
    const raw = input.value.slice(0, digit) + input.value.slice(digit + 1);
    update(raw, event.key === 'Backspace' ? digit : start);
  }
  return <TextInput {...props} ref={ref} inputMode="decimal" value={displayed} onKeyDown={handleKeyDown} onChange={event => update(event.target.value, event.target.selectionStart ?? event.target.value.length)} />;
}
