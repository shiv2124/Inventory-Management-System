export function prQuantityIssue(items) {
  const item = items.find(item => !Number.isSafeInteger(Number(item.requestedQty)) || Number(item.requestedQty) <= 0 || Number(item.requestedQty) > 100000);
  return item ? { productId: item.productId, message: `${item.productName}: quantity must be a whole number between 1 and 100000.` } : null;
}
