import { useSales } from '../../hooks/useSales';
import Button from '../ui/Button';
export default function SalesNotice({ error, notice, task }) {
  const sales = useSales();
  const message = error || task?.error || sales.error;
  return <>{message && <div role="alert" className="card p-4 border-rose-200 bg-rose-50 text-xs text-rose-700">{message}{task?.pending && <div className="mt-3 space-y-2"><p>The result is uncertain. Retry this same request before starting another operation.</p><Button disabled={task.busy} onClick={task.retry}>Retry same operation</Button></div>}</div>}{(notice || task?.notice) && <div role="status" className="card p-4 border-emerald-200 bg-emerald-50 text-xs text-emerald-800">{notice || task.notice}</div>}</>;
}
