export default function ListToolbar({ search, filters, children, className = '' }) {
  return <div className={`list-toolbar ${className}`.trim()}>{search}{filters && <div className="toolbar-filters">{filters}</div>}{children}</div>;
}
