import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Icon from './Icon';

const pad = n => String(n).padStart(2, '0');
const iso = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parse = value => value ? new Date(`${value}T12:00:00`) : null;
const label = value => { const date = parse(value); return date ? `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}` : 'Select date'; };
const rangeLabel = (from, to) => {
  if (!from && !to) return 'Select date range';
  if (!to) return `${label(from)}  →  End date`;
  return `${label(from)}  →  ${label(to)}`;
};
const monthLabel = date => date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
const sameDay = (a, b) => a && b && iso(a) === iso(b);

function Calendar({ value, month: visibleMonth, onSelect, min, max, rangeStart, rangeEnd, onMonthChange, style }) {
  const selected = parse(value), start = parse(rangeStart), end = parse(rangeEnd);
  const month = visibleMonth || selected || start || new Date();
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const startOffset = first.getDay();
  const minDate = parse(min), maxDate = parse(max);
  const cells = Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - startOffset + 1));
  return <div className="date-picker-calendar" style={style} role="dialog" aria-label="Choose date">
    <div className="date-picker-header"><button type="button" className="date-picker-nav" onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month">‹</button><strong>{monthLabel(month)}</strong><button type="button" className="date-picker-nav" onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month">›</button></div>
    <div className="date-picker-weekdays">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(day => <span key={day}>{day}</span>)}</div>
    <div className="date-picker-grid">{cells.map((date, index) => {
      const current = iso(date), outside = date.getMonth() !== month.getMonth(), disabled = (minDate && date < minDate) || (maxDate && date > maxDate);
      const inRange = start && end && date >= start && date <= end;
      return <button type="button" key={index} disabled={disabled} className={`date-picker-day ${outside ? 'is-outside' : ''} ${sameDay(date, selected) || sameDay(date, start) || sameDay(date, end) ? 'is-selected' : ''} ${inRange ? 'is-range' : ''}`} onClick={() => onSelect(current)}>{date.getDate()}</button>;
    })}</div>
    <div className="date-picker-footer"><button type="button" onClick={() => onSelect('')}>Clear</button><button type="button" onClick={() => onSelect(iso(new Date()))}>Today</button></div>
  </div>;
}

export const DatePicker = forwardRef(function DatePicker({ value = '', onChange, onKeyDown, min, max, placeholder = 'Select date', ariaLabel = 'Date', disabled = false, className = '' }, forwardedRef) {
  const [open, setOpen] = useState(false), [month, setMonth] = useState(() => parse(value) || new Date()), [position, setPosition] = useState(null), ref = useRef(null);
  const triggerRef = useRef(null);
  useImperativeHandle(forwardedRef, () => ({ focus: () => triggerRef.current?.focus() }), []);
  useEffect(() => { const close = event => { if (!ref.current?.contains(event.target)) setOpen(false); }; document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close); }, []);
  const text = value ? label(value) : placeholder;
  const toggle = () => { if (disabled) return; const next = !open; if (next) { const rect = ref.current?.querySelector('button')?.getBoundingClientRect(); const popupHeight = 270; const top = rect && rect.bottom + 6 + popupHeight > window.innerHeight ? rect.top - popupHeight - 6 : rect?.bottom + 6; setPosition(rect ? { top, left: Math.max(8, Math.min(rect.left, window.innerWidth - 240)) } : null); setMonth(parse(value) || new Date()); } setOpen(next); };
  return <div className={`date-picker ${className}`.trim()} ref={ref}><button ref={triggerRef} type="button" disabled={disabled} className={`date-picker-trigger ${value ? '' : 'is-placeholder'}`} aria-label={ariaLabel} aria-expanded={open} onKeyDown={onKeyDown} onClick={toggle}><span>{text}</span><Icon name="calendar" /></button>{open && <Calendar value={value} month={month} min={min} max={max} style={position} onMonthChange={setMonth} onSelect={next => { onChange?.({ target: { value: next } }); if (next) setOpen(false); }} />}</div>;
});

export function DateRangePicker({ from = '', to = '', onFromChange, onToChange, onClear, max }) {
  const [open, setOpen] = useState(false), [phase, setPhase] = useState(from ? 'end' : 'start'), [month, setMonth] = useState(() => parse(from) || new Date()), [position, setPosition] = useState(null), ref = useRef(null);
  useEffect(() => { const close = event => { if (!ref.current?.contains(event.target)) setOpen(false); }; document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close); }, []);
  const display = rangeLabel(from, to);
  const select = value => { if (phase === 'start' || !from || (from && to)) { onFromChange?.({ target: { value } }); onToChange?.({ target: { value: '' } }); setPhase('end'); } else { const next = value < from ? from : value; onToChange?.({ target: { value: next } }); setOpen(false); setPhase('start'); } };
  const toggle = () => { const next = !open; if (next) { const rect = ref.current?.querySelector('button')?.getBoundingClientRect(); const popupHeight = 270; const top = rect && rect.bottom + 6 + popupHeight > window.innerHeight ? rect.top - popupHeight - 6 : rect?.bottom + 6; setPosition(rect ? { top, left: Math.max(8, Math.min(rect.left, window.innerWidth - 240)) } : null); setMonth(parse(from) || new Date()); } setOpen(next); };
  return <div className="date-picker date-range-picker" ref={ref}><button type="button" className={`date-picker-trigger ${from || to ? '' : 'is-placeholder'}`} aria-label="Date range" aria-expanded={open} onClick={toggle}>{display}<Icon name="calendar" /></button>{open && <Calendar value={phase === 'start' ? from : to} month={month} max={max} rangeStart={from} rangeEnd={to} style={position} onMonthChange={setMonth} onSelect={select} />}{(from || to) && <button type="button" className="date-picker-clear" onClick={() => { onClear?.(); setPhase('start'); }}>×</button>}</div>;
}
