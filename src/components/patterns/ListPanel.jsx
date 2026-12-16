import Card from '../ui/Card';

export default function ListPanel({ toolbar, className = '', children, ...props }) {
  return <Card className={`list-panel ${className}`.trim()} {...props}>{toolbar}{children}</Card>;
}
