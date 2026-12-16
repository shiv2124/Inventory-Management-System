import {Link} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {useData} from '../../context/DataContext';
import {canViewPricing} from '../../services/pricingView';
import {pricingUrl} from '../../config/pricingNavigation';
import Icon from '../ui/Icon';

export default function StockAttentionNotice() {
  const {products}=useData(),{can}=useAuth();
  const pending=products.filter(p=>p.pricingPendingQuantity>0),blocked=products.filter(p=>p.blockedQuantity>0),unallocated=products.filter(p=>p.unallocatedQuantity>0);
  const entries=[];
  if(pending.length&&(canViewPricing(can)||can('stock_view')))entries.push({key:'pending',icon:'tag',title:'Pricing pending',text:`${pending.length} ${pending.length===1?'product has':'products have'} ${pending.reduce((s,p)=>s+p.pricingPendingQuantity,0)} units awaiting checks or a pricing decision.`,to:canViewPricing(can)?pricingUrl(pending.length===1?pending[0].id:null,pending.length===1?{availability:'pending'}:{}):'/inventory/stock?availability=pending',action:canViewPricing(can)?'Review pricing':'Show pending stock'});
  if(blocked.length&&can('stock_view'))entries.push({key:'blocked',icon:'ban',title:'Blocked / expired stock',text:`${blocked.length} ${blocked.length===1?'product needs':'products need'} a stock availability check.`,to:'/inventory/stock?availability=blocked',action:'View stock'});
  if(unallocated.length&&can('stock_view'))entries.push({key:'unallocated',icon:'clipboard',title:'Incomplete stock details',text:`${unallocated.length} ${unallocated.length===1?'product has':'products have'} quantities without complete batch records.`,to:'/inventory/stock?availability=unallocated',action:'View stock'});
  if(!entries.length)return null;
  return <section className="card divide-y divide-slate-100" aria-label="Stock attention">{entries.map(entry=><div key={entry.key} className="flex flex-wrap items-center gap-3 px-4 py-3">
    <span className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0"><Icon name={entry.icon}/></span>
    <div className="flex-1 min-w-40"><p className="font-semibold text-xs text-slate-800">{entry.title}</p><p className="text-xs text-slate-500 mt-1">{entry.text}</p></div>
    <Link className="button-secondary button-small" to={entry.to}>{entry.action}</Link>
  </div>)}</section>;
}
