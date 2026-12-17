import ListSelect from './ListSelect';

export default function FilterSelect({ label, value, onChange, options, menuClassName = '' }) {
  return <ListSelect menuClassName={menuClassName} aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
    {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
  </ListSelect>;
}
