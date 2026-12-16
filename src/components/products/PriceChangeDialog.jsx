import {useId,useRef} from 'react';
import {useAuth} from '../../context/AuthContext';
import {useModalFocusTrap} from '../../hooks/useModalFocusTrap';
import {ISSUE_LABELS} from '../../services/pricingView';
import ModalPortal from '../ui/ModalPortal';
import ModalCloseButton from '../ui/ModalCloseButton';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Table,{TableScroll} from '../ui/Table';

const money=value=>value==null?'Not set':new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value/100);

export default function PriceChangeDialog({product,view,impact,currentPrice,busy,error,priceChanged,onClose,onConfirm}) {
  const {can}=useAuth(),ref=useRef(null),title=useId(),unit=product.unit||'pcs';
  useModalFocusTrap(true,onClose,ref);
  const blocked=priceChanged||impact.error||!impact.canSave;
  return <ModalPortal onClose={onClose}><div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"><section ref={ref} role="dialog" aria-modal="true" aria-labelledby={title} aria-busy={busy} className="price-change-dialog">
    <header><div><h2 id={title}>Confirm selling price</h2><p>{product.name} · {product.sku}</p></div><ModalCloseButton disabled={busy} aria-label="Close price confirmation" onClick={onClose}/></header>
    <div className="price-change-content">
      <div className="price-change-amount"><div><span>Current price</span><strong>{money(currentPrice)}</strong></div><span aria-hidden="true">→</span><div><span>New selling price</span><strong>{money(impact.price)}</strong></div></div>
      <p className="stock-help">This change applies to the product's active selling price and its remaining receipt stock. Original purchase costs, printed MRP and physical quantities stay the same.</p>
      {priceChanged&&<p role="alert" className="stock-inline-warning">The active price changed while you were reviewing. Close this popup and review the new price before saving.</p>}
      {impact.error?<p role="alert" className="stock-inline-warning">{impact.error}</p>:<>
        <div className="price-impact-totals">{[['sellable','Eligible for sale'],['pending','Pricing pending'],['blocked','Blocked / expired'],['unallocated','Incomplete details']].map(([key,label])=><div key={key}><span>{label}</span><strong>{impact.totals[key]} <small>{unit}</small></strong></div>)}</div>
        {!impact.canSave&&<p role="alert" className="stock-inline-warning">{impact.mrpConflict?`${impact.mrpConflict} ${unit} still have a lower printed MRP. This price can be saved after those units are sold, damaged, or otherwise removed from sale.`:impact.marginConflict?`${impact.marginConflict} ${unit} would fall below the minimum margin. Increase the selling price or change the applicable margin policy before saving.`:impact.incompletePricing?`${impact.incompletePricing} ${unit} are missing pricing information. Complete the purchase cost, printed MRP, and store margin before saving.`:'Some stock has incomplete batch details. Complete those details before changing the price.'}</p>}
        {impact.canSave&&impact.totals.pending>0&&<p className="stock-inline-warning">{impact.totals.pending} {unit} will remain selling price pending. Review their reasons below.</p>}
        {impact.rows.length>0&&<TableScroll><Table className="price-impact-table"><thead><tr><th>Receipt / Batch</th><th>Remaining</th>{can('mrp_view')&&<th>Printed MRP</th>}{can('products_view_cost')&&<th>Unit cost</th>}{can('margin_view')&&can('selling_price_view')&&<><th>Current margin</th><th>New margin</th></>}<th>Result</th></tr></thead><tbody>{impact.rows.map(layer=><tr key={layer.id}>
          <td><strong>{layer.invoiceNumber||layer.grnNumber||'Source not recorded'}</strong><p className="receipt-meta">{layer.batchId}</p></td><td>{layer.quantity} {unit}</td>
          {can('mrp_view')&&<td>{money(view.groups.find(group=>group.id===layer.batchId)?.mrpPaise)}</td>}{can('products_view_cost')&&<td>{money(layer.unitCostPaise)}</td>}
          {can('margin_view')&&can('selling_price_view')&&<><td>{layer.grossMargin!=null?layer.grossMargin.toFixed(2)+'%':'—'}</td><td className={layer.previewIssues.includes('LOW_MARGIN')?'price-margin-invalid':''}>{layer.previewMargin!=null?layer.previewMargin.toFixed(2)+'%':'—'}</td></>}
          <td className={layer.previewIssue==='MRP_CONFLICT'||layer.previewIssues.includes('LOW_MARGIN')?'price-result-invalid':''}><Badge tone={layer.previewIssue==='MRP_CONFLICT'||layer.previewIssues.includes('LOW_MARGIN')?'danger':layer.previewIssue==='READY'?'success':layer.previewIssue==='BLOCKED'?'danger':'warning'}>{layer.previewIssue==='MRP_CONFLICT'?'Pending: price exceeds MRP':layer.previewIssues.includes('LOW_MARGIN')?'Below minimum margin':layer.previewIssue==='READY'?'Eligible for sale':layer.previewIssues.map(key=>ISSUE_LABELS[key]).join(' · ')}</Badge></td>
        </tr>)}</tbody></Table></TableScroll>}
        {!impact.rows.length&&<p className="stock-help">No remaining receipt stock. This price will be used for future eligible stock.</p>}
      </>}
      {error&&<p role="alert" className="stock-inline-warning">{error}</p>}
    </div>
    <footer><p>The final save rechecks the latest stock and price.</p><div><Button variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button><Button disabled={busy||Boolean(blocked)} onClick={onConfirm}>{busy?'Saving...':'Confirm & save'}</Button></div></footer>
  </section></div></ModalPortal>;
}
