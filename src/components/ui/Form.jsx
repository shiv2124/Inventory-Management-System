import {useRef,useState,useLayoutEffect} from 'react';
import {formIssue} from '../../utils/formValidation';
export default function Form({onSubmit,children,ref:forwardedRef,...props}){
  const local=useRef(null),busy=useRef(false),[pending,setPending]=useState(false),[error,setError]=useState('');
  const previousNotice=useRef('');
  useLayoutEffect(()=>{const form=local.current;if(!form)return;const notice=[...form.children].find(e=>e.getAttribute('role')==='alert'||e.classList.contains('bg-rose-50')||e.classList.contains('bg-emerald-50'));const text=notice?.textContent||'';if(text&&text!==previousNotice.current){notice.setAttribute('role',notice.classList.contains('bg-emerald-50')?'status':'alert');form.scrollTo({top:0,behavior:'instant'});}previousNotice.current=text;});
  return <form {...props} autoComplete={props.autoComplete ?? 'off'} noValidate aria-busy={pending} ref={node=>{local.current=node;if(typeof forwardedRef==='function')forwardedRef(node);else if(forwardedRef)forwardedRef.current=node;}} onChange={event=>{setError('');props.onChange?.(event);}} onSubmit={async event=>{
    event.preventDefault();if(busy.current)return;const issue=formIssue(local.current);
    if(issue){setError(issue.message);issue.field.focus({preventScroll:true});local.current.scrollTo({top:0,behavior:'instant'});return;}
    setError('');busy.current=true;setPending(true);
    try { await onSubmit?.(event); } catch(failure) {setError(failure.message||'Unable to save. Please try again.');local.current?.scrollTo({top:0,behavior:'instant'});}
    finally {busy.current=false;setPending(false);}
  }}>{error&&<div role="alert" className="form-validation-error">{error}</div>}{children}</form>;
}
