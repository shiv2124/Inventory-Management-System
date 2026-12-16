import { useEffect, useState } from 'react';
import { localDateInputMinimum } from '../utils/purchaseDeliveryDate';

// Keep native date-input minimums aligned with the laptop's local calendar.
export default function useDeviceDate() {
  const [today, setToday] = useState(() => localDateInputMinimum());
  useEffect(() => {
    const refresh = () => setToday(localDateInputMinimum());
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return today;
}
