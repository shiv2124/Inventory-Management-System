import Select from './Select';
// Shared list dimensions; popup appearance is the same as form dropdowns.
export default function ListSelect({ children, className = '', ...props }) {
  return <Select className={`list-control list-select ${className}`.trim()} {...props}>{children}</Select>;
}
