import Card from '../ui/Card';

export default function DirectoryCard({ onClick, className = '', children, ...props }) {
  return <Card className={`directory-card ${onClick ? 'interactive-card' : ''} ${className}`.trim()} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={onClick ? event => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(event); }
  } : undefined} {...props}>{children}</Card>;
}
