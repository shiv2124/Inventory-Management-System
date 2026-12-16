import Icon from './Icon';

export default function ModalCloseButton({ className = '', 'aria-label': label = 'Close dialog', ...props }) {
  return <button {...props} onClick={event=>{if(event.currentTarget.closest('[data-modal-layer]')?.querySelector('[aria-busy="true"]'))return;props.onClick?.(event);}} type="button" aria-label={label} className={`modal-close-button ${className}`.trim()}>
    <Icon name="x" size={18} />
  </button>;
}
