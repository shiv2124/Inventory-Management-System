export default function Table({ className = '', children, ...props }) {
  return <table className={`data-table ${className}`.trim()} {...props}>{children}</table>;
}

export function TableScroll({ className = '', children, ...props }) {
  return <div className={`table-scroll ${className}`.trim()} {...props}>{children}</div>;
}
