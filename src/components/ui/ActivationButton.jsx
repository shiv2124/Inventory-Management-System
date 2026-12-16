export default function ActivationButton({ isActive, className = '', ...props }) {
  return <button type="button" className={`activation-button ${isActive ? 'activation-button-deactivate' : 'activation-button-activate'} ${className}`.trim()} {...props}>
    {isActive ? 'Deactivate' : 'Activate'}
  </button>;
}
