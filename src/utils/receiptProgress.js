// Count accepted units only. Undelivered and damaged units remain outstanding.
export function receiptProgress(poItems, receivedItems) {
  const seen = new Set();
  for (const line of receivedItems) {
    if (seen.has(line.productId) || !poItems.some(item => item.productId === line.productId)) {
      throw new Error('Invalid or repeated product in this delivery.');
    }
    seen.add(line.productId);
  }
  const items = poItems.map(item => {
    const receipt = receivedItems.find(line => line.productId === item.productId);
    const accepted = Number(receipt?.receivedQty || 0);
    const damaged = Number(receipt?.damagedQty || 0);
    if (![accepted, damaged].every(qty => Number.isSafeInteger(qty) && qty >= 0)) {
      throw new Error('Enter whole quantities of zero or more.');
    }
    const receivedQty = Number(item.receivedQty || 0) + accepted;
    if (accepted + damaged > Number(item.orderQty) - Number(item.receivedQty || 0)) {
      throw new Error(`Accepted plus damaged quantity for "${item.productName}" exceeds the outstanding quantity.`);
    }
    if (receivedQty > Number(item.orderQty)) {
      throw new Error(`Accepted quantity for "${item.productName}" exceeds ordered quantity (${item.orderQty}).`);
    }
    return { ...item, receivedQty, damagedQty: Number(item.damagedQty || 0) + damaged };
  });
  return {
    items,
    totalReceivedQty: items.reduce((sum, item) => sum + item.receivedQty, 0),
    status: items.every(item => item.receivedQty >= item.orderQty) ? 'COMPLETED' : 'PARTIALLY_RECEIVED'
  };
}
