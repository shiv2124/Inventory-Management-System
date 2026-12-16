const VARIANTS = { primary: 'button-primary', secondary: 'button-secondary', edit: 'button-edit', danger: 'button-danger', ghost: 'button-ghost', success: 'button-success', destructive: 'button-destructive' };

export default function Button({ variant = 'primary', size = 'default', type = 'button', className = '', children, ...props }) {
  return <button type={type} className={`button ${VARIANTS[variant] || VARIANTS.primary} ${size === 'small' ? 'button-small' : size === 'icon' ? 'button-icon' : ''} ${className}`.trim()} {...props}>{children}</button>;
}
