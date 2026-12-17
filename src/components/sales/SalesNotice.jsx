import { useSales } from '../../hooks/useSales';
import Button from '../ui/Button';
import { useEffect, useState } from 'react';
function TimedSalesFeedback({ message, success, task }) {
  const [dismissedMessage, setDismissedMessage] = useState(false), [dismissedSuccess, setDismissedSuccess] = useState(false);
  useEffect(() => {
    if (!message || task?.pending) return undefined;
    const timer = setTimeout(() => setDismissedMessage(true), 4500);
    return () => clearTimeout(timer);
  }, [message, task?.pending]);
  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setDismissedSuccess(true), 4000);
    return () => clearTimeout(timer);
  }, [success]);
  return <>{message && !dismissedMessage && <div role="alert" className="card p-4 border-rose-200 bg-rose-50 text-xs text-rose-700">{message}{task?.pending && <div className="mt-3 space-y-2"><p>The result is uncertain. Retry this same request before starting another operation.</p><Button disabled={task.busy} onClick={task.retry}>Retry same operation</Button></div>}</div>}{success && !dismissedSuccess && <div role="status" className="card p-4 border-emerald-200 bg-emerald-50 text-xs text-emerald-800">{success}</div>}</>;
}
export default function SalesNotice({ error, notice, task }) {
  const sales = useSales();
  const message = error || task?.error || sales.error;
  const success = notice || task?.notice;
  return <TimedSalesFeedback key={`${message || ''}|${success || ''}`} message={message} success={success} task={task} />;
}
