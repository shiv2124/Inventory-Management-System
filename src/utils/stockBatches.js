// Internal price/expiry groups, independent of supplier or manufacturer batch numbers.
export function normalizedExpiryGroups(groups = []) {
  const merged = new Map();
  for (const group of groups) {
    const expiryDate = group.expiryDate || '';
    merged.set(expiryDate, (merged.get(expiryDate) || 0) + Number(group.quantity));
  }
  return [...merged].map(([expiryDate, quantity]) => ({ expiryDate, quantity }));
}

export async function batchIdentity(productId, prices, expiryDate) {
  const values = [productId, ...['unitCost', 'mrp', 'sellingPrice'].map(field => Math.round(Number(prices[field]) * 100)), expiryDate || ''];
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(values)));
  return 'BAT-' + [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export function creditBatchGroups(existing, allocations, metadata) {
  const groups = { ...(existing?.groups || {}) };
  for (const allocation of allocations) {
    const previous = groups[allocation.batchId];
    groups[allocation.batchId] = {
      ...allocation, quantity: (previous?.quantity || 0) + allocation.quantity,
      receivedQuantity: (previous?.receivedQuantity || 0) + allocation.quantity,
      createdAt: previous?.createdAt || metadata.now, updatedAt: metadata.now,
      firstReceiptId: previous?.firstReceiptId || metadata.receiptId,
      lastReceiptId: metadata.receiptId,
    };
  }
  return groups;
}
