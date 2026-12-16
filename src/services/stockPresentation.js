import {ISSUE_LABELS,canViewPricing} from './pricingView.js';
import {pricingUrl} from '../config/pricingNavigation.js';

export const STOCK_BUCKETS=[['sellable','Sellable','healthy'],['pending','Pricing pending','pending'],['blocked','Blocked / expired','blocked'],['unallocated','Incomplete details','incomplete']];

const positive=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
export function availabilitySummary(product,view){
  return view?.summary || {physical:positive(product.stockQuantity),sellable:positive(product.sellableQuantity),pending:positive(product.pricingPendingQuantity),blocked:positive(product.blockedQuantity),unallocated:positive(product.unallocatedQuantity)};
}

// Quantities belong to reasons, not separate inventory buckets: one receipt can
// fail both MRP and margin checks. Never add these quantities to physical stock.
export function stockAttention(product,view){
  const totals=availabilitySummary(product,view),reasons=new Map();
  for(const layer of view?.layers||[]){
    if(!(layer.quantity>0)||layer.availability!=='pending')continue;
    const displayKeys=new Set((layer.issues?.length?layer.issues:['AWAITING_VERIFICATION']).filter(key=>!['READY','BLOCKED','UNALLOCATED'].includes(key)).map(key=>key==='LOW_MARGIN'?'LOW_MARGIN':'AWAITING_VERIFICATION'));
    for(const key of displayKeys){
      const old=reasons.get(key);
      reasons.set(key,{key,label:ISSUE_LABELS[key]||key,quantity:(old?.quantity||0)+positive(layer.quantity),tone:'warning',availability:'pending'});
    }
  }
  if(totals.pending>0&&!reasons.size)reasons.set('AWAITING_VERIFICATION',{key:'AWAITING_VERIFICATION',label:'Pricing pending',quantity:totals.pending,tone:'warning',availability:'pending'});
  if(totals.blocked>0)reasons.set('BLOCKED',{key:'BLOCKED',label:'Blocked / expired',quantity:totals.blocked,tone:'danger',availability:'blocked'});
  if(totals.unallocated>0)reasons.set('UNALLOCATED',{key:'UNALLOCATED',label:'Incomplete stock details',quantity:totals.unallocated,tone:'neutral',availability:'unallocated'});
  return [...reasons.values()];
}

export function attentionDestination(productId,issue,can){
  if(issue.availability==='pending'&&canViewPricing(can))return {to:pricingUrl(productId,{availability:'pending'}),label:can('pricing_approve')?'Review pricing':'View pricing'};
  if(can('stock_view'))return {to:'/inventory/stock?'+new URLSearchParams({product:productId,availability:issue.availability}),label:issue.availability==='blocked'?'View blocked stock':issue.availability==='unallocated'?'View incomplete stock':'View pending stock'};
  return null;
}

export function attentionProducts(rows,can){
  return rows.map(({product,view})=>({product,issues:stockAttention(product,view).filter(issue=>attentionDestination(product.id,issue,can))})).filter(row=>row.issues.length>0);
}
