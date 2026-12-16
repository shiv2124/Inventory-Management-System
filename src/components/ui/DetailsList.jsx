// Shared label/value rows for catalog facts, pricing and policy controls.
export default function DetailsList({ rows }) {
  return <dl className="divide-y divide-slate-100">{rows.filter(Boolean).map(([label,value])=>
    <div key={label} className="grid grid-cols-[minmax(110px,2fr)_3fr] gap-4 py-2">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900 break-words min-w-0">{value ?? '—'}</dd>
    </div>
  )}</dl>;
}
