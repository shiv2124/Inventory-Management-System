import Icon from './Icon';
import { useId } from 'react';

export default function SearchInput({ label = 'Search records', placeholder = 'Search...', className = '', inputClassName = '', value, onChange, onClear, id, ...props }) {
  const generatedId = useId();
  return <div className={`search-field ${className}`.trim()}>
    <label className="sr-only" htmlFor={id || generatedId}>{label}</label>
    <span className="search-icon" aria-hidden="true"><Icon name="search" /></span>
    <input maxLength={100} id={id || generatedId} type="search" className={`search-input ${inputClassName}`.trim()} placeholder={placeholder} value={value} onChange={onChange} {...props} />
    {onClear && value && <button type="button" className="search-clear" aria-label="Clear search" onClick={onClear} title="Dismiss message"><Icon name="x" /></button>}
  </div>;
}
