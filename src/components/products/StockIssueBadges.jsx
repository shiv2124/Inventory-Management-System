import {useRef,useState,useId} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {useModalFocusTrap} from '../../hooks/useModalFocusTrap';
import {attentionDestination} from '../../services/stockPresentation';
import ModalPortal from '../ui/ModalPortal';
import ModalCloseButton from '../ui/ModalCloseButton';
import Badge from '../ui/Badge';

export function StockIssueList({product,issues,onNavigate}){
  const {can}=useAuth();
  return <div className="stock-issue-list">{issues.map(issue=>{
    const action=attentionDestination(product.id,issue,can);
    return <div key={issue.key} className="stock-issue-row"><div><Badge tone={issue.tone}>{issue.label}</Badge><p>{issue.quantity} {product.unit||'pcs'} affected</p></div>{action&&<Link className="button-secondary button-small" to={action.to} onClick={onNavigate}>{action.label}</Link>}</div>;
  })}</div>;
}

export default function StockIssueBadges({product,issues,limit=2}){
  const [open,setOpen]=useState(false),ref=useRef(null),title=useId();
  useModalFocusTrap(open,()=>setOpen(false),ref);
  if(!issues.length)return <span className="text-slate-400">—</span>;
  return <><div className="stock-issue-badges" onClick={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}>
    {issues.slice(0,limit).map(issue=><Badge key={issue.key} tone={issue.tone}>{issue.quantity} {product.unit||'pcs'} · {issue.label}</Badge>)}
    {issues.length>limit&&<button type="button" className="stock-more-issues" aria-haspopup="dialog" onClick={()=>setOpen(true)}>+{issues.length-limit} more <span className="sr-only">{issues.length-limit===1?'issue':'issues'} for {product.name}</span></button>}
  </div>{open&&<ModalPortal onClose={()=>setOpen(false)}><div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4" onClick={event=>{event.stopPropagation();setOpen(false);}}><section ref={ref} role="dialog" aria-modal="true" aria-labelledby={title} className="stock-issues-dialog" onClick={e=>e.stopPropagation()}><header><div><h2 id={title}>{product.name} — {issues.length} issues</h2><p>All reasons affecting this product. One receipt can have more than one issue.</p></div><ModalCloseButton onClick={()=>setOpen(false)}/></header><div className="stock-issues-body"><StockIssueList product={product} issues={issues} onNavigate={()=>setOpen(false)}/><p className="stock-help">Affected quantities can overlap between reasons; they are not added together as stock.</p></div></section></div></ModalPortal>}</>;
}
