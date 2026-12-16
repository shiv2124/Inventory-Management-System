import {availabilitySummary,STOCK_BUCKETS} from '../../services/stockPresentation';

export default function StockAvailability({product,view}){
  const summary=availabilitySummary(product,view),unit=product.unit||'pcs';
  return <section aria-label="Stock availability" className="stock-availability">
    <div className="stock-physical-total"><span>Physical stock</span><strong>{summary.physical} <small>{unit}</small></strong></div>
    <div className="stock-availability-cards">{STOCK_BUCKETS.map(([key,label,tone])=><div key={key} data-tone={tone}><span>{label}</span><strong>{summary[key]||0} <small>{unit}</small></strong></div>)}</div>
  </section>;
}
