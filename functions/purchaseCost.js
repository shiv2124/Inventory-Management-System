export function purchaseCostIssue(value) {
  if (value == null || typeof value === 'string' && value.trim() === '') return 'Enter a purchase cost.';
  if (!['string','number'].includes(typeof value) || !Number.isFinite(Number(value)) || Number(value) <= 0) return 'Purchase cost must be greater than zero.';
  if(Number(value)>1000000)return 'Purchase cost cannot exceed 1000000.';
  if (Math.abs(Number(value)*100-Math.round(Number(value)*100))>0.00001) return 'Purchase cost can have up to two decimal places.';
  return '';
}

export function purchaseUnitCost(product, fallback = '') {
  const value=product?.purchasePrice ?? product?.costPrice ?? fallback;
  return purchaseCostIssue(value) ? '' : Number(value);
}

export function receiptLayerUnitCostPaise(key,layer,order,openingCosts={}) {
  if (layer.costSource === 'EXISTING_STOCK_SETUP') {
    const value=openingCosts[key]?.unitCostPaise;
    return Number.isSafeInteger(value)&&value>0?value:null;
  }
  const cost=order?.items?.find(item=>item.productId===layer.productId)?.unitCost;
  return purchaseCostIssue(cost)?null:Math.round(Number(cost)*100);
}
