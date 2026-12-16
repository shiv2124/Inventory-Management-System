export default function InfoGrid({rows,className=''}) {
  return <dl className={`info-grid ${className}`.trim()}>{rows.filter(Boolean).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value??'—'}</dd></div>)}</dl>;
}
