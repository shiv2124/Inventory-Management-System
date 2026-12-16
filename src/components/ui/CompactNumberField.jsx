import { useId } from 'react';
import NumberInput from './NumberInput';

// Opt-in sizing and whole-unit stepping; decimal amounts can still be typed.
export default function CompactNumberField({label,helper,hideLabel=false,className='',...props}) {
  const id=useId();
  return <div className={`min-w-0 ${className}`}>
    <label htmlFor={id} className={hideLabel?'sr-only':'block font-semibold text-slate-700 mb-1'}>{label}</label>
    <NumberInput {...props} id={id} step="1" precision={2} wheelStep={1} className="w-28 max-w-full" />
    {helper&&<p className="mt-1 text-[11px] text-slate-500">{helper}</p>}
  </div>;
}
