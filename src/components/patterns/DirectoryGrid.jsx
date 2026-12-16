export default function DirectoryGrid({ className = '', children, ...props }) {
  return <div className={`directory-grid ${className}`.trim()} {...props}>{children}</div>;
}
