import ListSelect from './ListSelect';

export default function FilterSelect({ label, value, onChange, options }) {
  return <ListSelect aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
    {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
  </ListSelect>;
}
