export function receivingProgress(po) {
  return (po.items || []).reduce((progress, item) => {
    const ordered = Math.max(0, Number(item.orderQty) || 0);
    const received = Math.max(0, Number(item.receivedQty) || 0);
    progress.ordered += ordered;
    progress.received += received;
    progress.remaining += Math.max(0, ordered - received);
    return progress;
  }, { ordered: 0, received: 0, remaining: 0 });
}

export function matchesReceivingOrder(po, query, status = 'ALL', productsById = new Map()) {
  const progress = receivingProgress(po);
  if (!['ORDERED', 'PARTIALLY_RECEIVED'].includes(po.status) || progress.remaining <= 0) return false;
  if (status === 'NOT_RECEIVED' && progress.received > 0) return false;
  if (status === 'PARTIALLY_RECEIVED' && progress.received <= 0) return false;
  const term = query.trim().toLowerCase();
  return !term || [po.poNumber, po.supplierName, ...(po.items || []).flatMap(item => {
    const product = productsById.get(item.productId);
    return [item.productName, item.barcode, item.sku, product?.name, product?.barcode, product?.sku];
  })].some(value => String(value || '').toLowerCase().includes(term));
}

export const RECEIVING_SORTS = [
  { value: 'expected', label: 'Expected delivery', field: po => po.expectedDeliveryDate || '9999-12-31', type: 'date' },
  { value: 'oldest', label: 'Oldest order', field: 'createdAt', type: 'date' },
  { value: 'newest', label: 'Newest order', field: 'createdAt', type: 'date', direction: 'desc' },
];
