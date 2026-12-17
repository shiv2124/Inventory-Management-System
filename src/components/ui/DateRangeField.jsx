import { DateRangePicker } from './DatePicker';
import { localDateInputMinimum } from '../../utils/purchaseDeliveryDate';

// A single grouped control for a reporting period. Keeping both values in one
// visual field avoids the scattered legacy date controls while preserving
// native keyboard/date-picker accessibility.
export default function DateRangeField({ from, to, onFromChange, onToChange, onClear, max = localDateInputMinimum() }) {
  const changeThroughToday=handler=>event=>{if(!event.target.value||event.target.value<=max)handler?.(event);};
  return <div className="date-range-field" role="group" aria-label="Date range"><DateRangePicker from={from} to={to} max={max} onFromChange={changeThroughToday(onFromChange)} onToChange={changeThroughToday(onToChange)} onClear={onClear} />{onClear && <button type="button" className="date-range-clear" onClick={onClear}>All dates</button>}</div>;
}
