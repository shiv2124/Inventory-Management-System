import { receiptLayerUnitCostPaise } from '../../functions/purchaseCost.js';
import { effectiveStamp, sparkLayerReady } from './sparkSchema.js';
import { stockSummary, stockEligibility, minimumMargin, marginPercent } from '../../functions/pricingPolicy.js';

export function watchStockInputs(subscribe, onUpdate, onError, clock = {}) {
  const now = clock.now || Date.now, schedule = clock.schedule || setTimeout, cancel = clock.cancel || clearTimeout;
  const stock = { receipts:{}, approvals:{}, batches:{}, priceVersions:{}, policyVersions:{}, date:'' };
  const loaded = new Set();
  let active = true, timer;
  const publish = () => { if (active && loaded.size === 5) onUpdate({ ...stock }); };
  const updateDate = () => {
    if (!active) return;
    stock.date = new Date(now()).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
    publish();
    timer = schedule(updateDate,Math.max(1000,Date.parse(stock.date+'T00:00:00+05:30')+86400000-now()));
  };
  updateDate();
  const stops = [['receipt_stock','receipts'],['stock_approvals','approvals'],['batch_stock','batches'],['pricing_versions','priceVersions'],['margin_policy_versions','policyVersions']].map(([name,field]) =>
    subscribe(name, rows => { if (active) { stock[field]=Object.fromEntries(rows.map(row=>[row.id,row]));loaded.add(field);publish(); } }, error => { if (active) onError(error); }));
  return () => { active=false;cancel(timer);stops.forEach(stop=>stop()); };
}

// Display projections use live, permission-filtered snapshots. Checkout still
// revalidates against authoritative documents inside its transaction.
export function projectAvailability(products, categories, inputs) {
  if (!inputs) return {};
  const { receipts = {}, approvals = {}, batches = {}, priceVersions = {}, policyVersions = {}, date } = inputs;
  return Object.fromEntries(products.map(product => {
    const stamp = effectiveStamp(product, categories, policyVersions);
    const groups = { ...batches[product.id]?.groups }, layers = {};
    for (const [id, layer] of Object.entries(receipts[product.id]?.layers || {})) {
      const approval = approvals[product.id]?.layers?.[id];
      if (groups[layer.batchId]) groups[layer.batchId] = { ...groups[layer.batchId], expiryDate: layer.expiryDate || '' };
      layers[id] = { ...layer, sparkEligible: sparkLayerReady({ sparkApproval: approval }, priceVersions[product.id]?.version, stamp, date)
        && approval?.epoch === policyVersions.__epoch?.version };
    }
    return [product.id, stockSummary(groups, layers, 0, {}, date, Number(product.stockQuantity) || 0)];
  }));
}

export function joinReceivingOrders(publicOrders, privateOrders) {
  const costs = new Map(privateOrders.map(order => [order.id, order]));
  return publicOrders.map(order => {
    const original = costs.get(order.id);
    if (!original) return order;
    return { ...original, ...order, items: order.items.map(line => ({
      ...original.items.find(item => item.productId === line.productId), ...line,
    })) };
  });
}

export function joinReceiptMRP(receipts, mrpRecords) {
  const prices = new Map(mrpRecords.map(record => [record.id, record]));
  return receipts.map(receipt => ({ ...receipt, receivedItems: (receipt.receivedItems || []).map(item => ({
    ...item, batchAllocations: (item.batchAllocations || []).map(group => ({
      ...group, ...prices.get(receipt.id)?.groups?.[group.batchId],
    })),
  })) }));
}

export function projectStockDetails(product, categories, inputs, labels, orders, prices, policies, can) {
  if (!inputs) return null;
  const summary=projectAvailability([product],categories,inputs)[product.id];
  const groups=Object.entries(inputs.batches[product.id]?.groups || {}).map(([id,group])=>({
    ...group,id,...(can('mrp_view')?labels[product.id]?.groups?.[id] || {}:{}),
  }));
  const groupMap=Object.fromEntries(groups.map(group=>[group.id,group]));
  const rule=minimumMargin(product,categories,policies), price=prices[product.id]?.pricePaise;
  const layers=can('products_view_cost')?Object.entries(inputs.receipts[product.id]?.layers || {}).map(([id,layer])=>{
    const order=orders.find(order=>order.id===layer.poId);
    const cost=receiptLayerUnitCostPaise(id,{...layer,productId:product.id},order,product.stockCostLayers);
    const group=groupMap[layer.batchId];
    const state=can('margin_view') && can('mrp_view') && can('selling_price_view') && cost!==null ? stockEligibility({unitCostPaise:cost,
      ...(inputs.approvals[product.id]?.layers?.[id]?.exception ? {exception:{pricePaise:price,minimum:rule.minimum,validUntil:inputs.approvals[product.id].layers[id].validUntil}} : {}),
    },group,price,rule,inputs.date) : null;
    return {...layer,id,unitCostPaise:cost,eligibility:state,
      ...(can('margin_view')&&can('selling_price_view')&&cost!==null?{grossMargin:marginPercent(price,cost)}:{}),
    };
  }):[];
  return {summary,groups,layers};
}
