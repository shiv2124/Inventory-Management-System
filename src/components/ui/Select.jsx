import { Children, Fragment, forwardRef, isValidElement } from 'react';
import CustomSelect from '../common/CustomSelect';

function optionText(value) {
  return Children.toArray(value).map(child => isValidElement(child) ? optionText(child.props.children) : String(child)).join('');
}
function optionsFromChildren(children, inheritedDisabled = false) {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement(child)) return [];
    if (child.type === Fragment || child.type === 'optgroup') return optionsFromChildren(child.props.children, inheritedDisabled || child.props.disabled);
    if (child.type !== 'option') return [];
    const label = optionText(child.props.children);
    return [{ value: String(child.props.value ?? label), label, disabled: inheritedDisabled || Boolean(child.props.disabled) }];
  });
}

// Keep the normal select value/onChange API while rendering the shared styled menu.
const Select = forwardRef(function Select({ children, className = '', value, defaultValue, onChange, onSelectAndNext, id, name, disabled, required, onFocus, onBlur, 'aria-label': ariaLabel, ...props }, ref) {
  const options = optionsFromChildren(children);
  const classes = className.split(/\s+/).filter(Boolean);
  const layout = classes.filter(token => /(^|:)(w-|min-w-|max-w-|flex-|shrink-|grow|col-|self-)/.test(token) || ['list-select', 'list-select-numeric'].includes(token));
  const trigger = classes.filter(token => !layout.includes(token) && !['form-input', 'form-select'].includes(token));
  if (classes.includes('form-input') && !layout.some(token => token.startsWith('w-'))) layout.push('w-full');
  const selected = String(value ?? defaultValue ?? options[0]?.value ?? '');
  return <CustomSelect {...props} ref={ref} options={options} value={selected}
    onChange={next => { if (next !== selected) onChange?.({ target: { value: next, id, name }, currentTarget: { value: next, id, name } }); }}
    onSelectAndNext={onSelectAndNext} disabled={disabled} ariaLabel={ariaLabel} triggerId={id} required={required}
    onFocus={onFocus} onBlur={onBlur} typeahead menuPlacement="floating"
    className={`inline-block align-middle min-w-0 max-w-full ${layout.join(' ')}`}
    triggerClassName={trigger.join(' ')} />;
});
export default Select;
