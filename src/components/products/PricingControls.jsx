import {pricingUrl} from '../../config/pricingNavigation';
import { Link } from 'react-router-dom';
import usePricingViews from '../../hooks/usePricingViews';
import { previewPrice, canViewPricing } from '../../services/pricingView';
import Table, {TableScroll} from '../ui/Table';
import InfoGrid from '../ui/InfoGrid';
import PriceChangeDialog from './PriceChangeDialog';
import DetailsList from '../ui/DetailsList';
import { useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { usePricing } from '../../context/PricingContext';
import { minimumMargin } from '../../../functions/pricingPolicy';
import CompactNumberField from '../ui/CompactNumberField';
import Button from '../ui/Button';
import StockIssueBadges from './StockIssueBadges';
import {stockAttention} from '../../services/stockPresentation';

export function MarginPolicyEditor({ scope, label='Minimum gross margin', inherited='', variant='section' }) {
  const { can }=useAuth(),{policies,perform}=usePricing();
  const saved=policies[scope]?.minimum;
  const {categories}=useData();
  const category=categories.find(item=>`category_${item.id}`===scope);
  const parentKey=category?.parentId?`category_${category.parentId}`:null;
  const parentMinimum=parentKey?policies[parentKey]?.minimum:null;
  const effective=inherited || (saved!=null ? `${saved}% - ${scope==='store'?'Store fallback':'Override'}` : parentMinimum!=null ? `${parentMinimum}% - ${categories.find(item=>item.id===category.parentId)?.name||'Parent category'}` : policies.store?.minimum!=null ? `${policies.store.minimum}% - Store fallback` : 'No minimum is configured');
  const [value,setValue]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const button=useRef(null);
  if (!can('margin_manage') && !can('margin_view')) return null;
  async function save(){if(busy)return;const candidate=value===null?saved:value;if(scope==='store'&&(candidate==null||candidate===''||!Number.isFinite(Number(candidate))||Number(candidate)<0||Number(candidate)>=100)){setMessage('Store minimum margin is required and must be from 0 to less than 100%.');return;}setBusy(true);setMessage('');try{const result=await perform({action:'setPolicy',scope,minimum:candidate ?? null});setMessage(result.message);}catch(error){setMessage(error.message);}finally{setBusy(false);}}
  const control = <div>
    <div className="flex flex-wrap items-center gap-2.5">
      <CompactNumberField hideLabel label="Minimum margin (%)" min="0" max="99.99" required={scope==='store'} aria-required={scope==='store'||undefined} aria-label={label} value={value ?? saved ?? ''} disabled={busy} onChange={e=>setValue(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();button.current?.focus();}}} placeholder={scope==='store'?'Required':'Inherit'} />
      <Button type="button" ref={button} disabled={busy} variant="secondary" onClick={save}>{busy?'Saving...':'Save margin policy'}</Button>
    </div>
    <p className="mt-1.5 text-[11px] font-normal text-slate-500">{scope==='store'?'Used when no product or category rule is set.':'Blank uses the parent category or store rule.'}</p>
  </div>;
  if(variant==='panel')return <section className="pricing-policy-section" aria-label={label}><h3>{label}</h3><InfoGrid rows={[
    ['Configured rule',saved==null?'Use inherited minimum':`${saved}% minimum`],['Effective minimum',effective]
  ]}/>{can('margin_manage')&&<div className="pricing-policy-control">{control}</div>}{message&&<p className="pricing-save-success" role="status">{message}</p>}</section>;
  return <section className={variant==='panel'?'card p-6 text-xs':'border-t border-slate-200 mt-4 pt-4 mb-5 text-xs'} aria-label={label}>
    <h3 className="font-bold text-slate-900 mb-2">{label}</h3>
    <DetailsList rows={[
      ['Rule',saved == null ? scope==='store' ? 'Not configured' : 'Use inherited minimum' : `${saved}% minimum`],
      ['Effective minimum',effective],
      can('margin_manage') && ['Minimum margin (%)',control],
    ]} />
    {message && <p className="mt-3 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-slate-700" role="status">{message}</p>}
  </section>;
}

export function ProductPricingPanel({product,categories=[],compact=false,renderReceipts}) {
  const {can}=useAuth(),{prices,policies,perform,stockInputs}=usePricing();
  const views=usePricingViews(),view=views.find(row=>row.product.id===product.id)?.view,current=prices[product.id];
  const [value,setValue]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failure,setFailure]=useState(false),[confirmation,setConfirmation]=useState(null),[saveError,setSaveError]=useState('');
  const input=useRef(null),button=useRef(null),inFlight=useRef(false);
  const rule=minimumMargin(product,categories,policies),canChange=can('pricing_approve')&&product.status==='ACTIVE';
  const impact=confirmation?previewPrice(view,product,confirmation.candidate,stockInputs?.date,policies.store?.minimum??null):null;
  const priceChanged=Boolean(confirmation&&(current?.version||0)!==confirmation.expectedVersion);
  function requestSave(){
    if(busy||!canChange)return;
    const next=previewPrice(view,product,value,stockInputs?.date,policies.store?.minimum??null);
    setMessage('');setSaveError('');
    if(next.error){setFailure(true);setMessage(next.error);input.current?.focus();return;}
    setConfirmation({candidate:value,expectedVersion:current?.version||0});
  }
  function closeConfirmation(){if(!inFlight.current){setConfirmation(null);setSaveError('');}}
  async function savePrice(){
    if(inFlight.current||!confirmation||priceChanged||!canChange)return;
    const latest=previewPrice(view,product,confirmation.candidate,stockInputs?.date,policies.store?.minimum??null);
    if(latest.error||!latest.canSave){setSaveError(latest.error||'Resolve the stock issues shown above before saving.');return;}
    inFlight.current=true;setBusy(true);setSaveError('');
    try{const result=await perform({action:'setPrice',productId:product.id,price:confirmation.candidate,expectedVersion:confirmation.expectedVersion});setFailure(false);setMessage(result.message);setValue('');setConfirmation(null);}
    catch(error){setSaveError(error.message);}
    finally{inFlight.current=false;setBusy(false);}
  }
  return <>
    <dl className="pricing-review-summary">
      {can('selling_price_view')&&<div><dt>Active selling price</dt><dd>{current?.pricePaise?'₹'+(current.pricePaise/100).toFixed(2):'Not priced'}</dd></div>}
      {(can('margin_view')||can('margin_manage'))&&<div><dt>Minimum margin</dt><dd>{rule.minimum==null?'Not configured':rule.minimum+'%'} <small>{rule.source==='store'?'Store rule':rule.source.startsWith('product_')?'Product override':'Category rule'}</small></dd></div>}
      <div><dt>Pricing pending</dt><dd>{view?.summary.pending||0} {product.unit||'pcs'}</dd></div>
      {view&&stockAttention(product,view).length>0&&<div className="pricing-review-issues"><StockIssueBadges product={product} issues={stockAttention(product,view)}/></div>}
    </dl>
    {(can('selling_price_view')||canChange)&&<section className={compact?'pricing-review-editor':'pricing-review-editor mt-4'} aria-label="Selling price"><h3>Selling price</h3>{canChange?<><p className="stock-help">Enter the new price. Save selling price shows its stock and margin impact before confirmation.</p><div className="price-entry"><CompactNumberField className="pricing-price-field" ref={input} label="New selling price (₹)" min="0" max="1000000" value={value} onChange={event=>{setValue(event.target.value);setMessage('');}} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();button.current?.focus();}}} disabled={busy} aria-label="New selling price"/><Button size="small" ref={button} disabled={busy||!view} onClick={requestSave}>Save selling price</Button></div></>:<p className="stock-help">Changing the selling price requires its existing permission.</p>}
      {message&&<p role={failure?'alert':'status'} className={failure?'stock-inline-warning':'pricing-save-success'}>{message}</p>}
    </section>}
    {renderReceipts?.(null)}
    {can('selling_price_view')&&<section className="pricing-history-section" aria-label="Price history"><h3>Price history</h3>{current?.history?.length>0?<TableScroll><Table><thead><tr><th>Previous selling price</th><th>Date</th></tr></thead><tbody>{current.history.slice().reverse().map((entry,index)=><tr key={index}><td className="font-semibold">₹{(entry.pricePaise/100).toFixed(2)}</td><td>{entry.approvedAt?.slice(0,16).replace('T',' ')||'Not recorded'}</td></tr>)}</tbody></Table></TableScroll>:<p className="stock-help">No previous price changes.</p>}</section>}
    {(can('margin_view')||can('margin_manage'))&&<MarginPolicyEditor key={`product_${product.id}`} variant="panel" scope={`product_${product.id}`} label="Margin policy" inherited={rule.minimum==null?'No minimum is configured':`${rule.minimum}% · ${rule.source==='store'?'Store rule':rule.source.startsWith('product_')?'Product override':'Category rule'}`}/>}
    {confirmation&&impact&&<PriceChangeDialog product={product} view={view} impact={impact} currentPrice={current?.pricePaise} busy={busy} priceChanged={priceChanged} error={saveError} onClose={closeConfirmation} onConfirm={savePrice}/>}
  </>;
}

export function ProductPricingSummary({product,categories=[]}) {
  const {can}=useAuth(),{prices,policies}=usePricing();
  const rule=minimumMargin(product,categories,policies),price=prices[product.id]?.pricePaise;
  if(!can('selling_price_view')&&!can('margin_view')&&!can('margin_manage')&&!canViewPricing(can))return null;
  return <section className="border-t border-slate-200 mt-4 pt-4 text-xs"><h3 className="panel-title mb-2">Pricing</h3><DetailsList rows={[
    can('selling_price_view')&&['Active selling price',price?'₹'+(price/100).toFixed(2):'Not priced'],
    (can('margin_view')||can('margin_manage'))&&['Effective minimum margin',rule.minimum==null?'Not configured':rule.minimum+'% — '+(rule.source==='store'?'Store fallback':rule.source.startsWith('product_')?'Product override':categories.find(c=>'category_'+c.id===rule.source)?.name||'Category')],
    canViewPricing(can)&&['Pricing actions',<Link className="button-secondary button-small" to={pricingUrl(product.id)}>{can('pricing_approve')||can('margin_manage')?'Manage pricing':'View pricing'}</Link>],
  ]}/></section>;
}
