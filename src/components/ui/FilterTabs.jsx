export default function FilterTabs({ options, value, onChange, label = 'Filter records', className = '' }) {
  return <div className={`filter-tabs ${className}`.trim()} role="group" aria-label={label}>
    {options.map(option => <button key={option.value} type="button" aria-pressed={value === option.value} className={`filter-tab ${value === option.value ? `filter-tab-active ${option.activeClassName || ''}` : ''}`.trim()} disabled={option.disabled} onClick={() => onChange(option.value)}>{option.label}</button>)}
  </div>;
}
