export const emptyReceiptGroup = () => ({ quantity:'', mrp:'', expiryDate:'' });

// The visible blank row is a draft, not accepted stock. Damaged-only and
// untouched product lines must not submit a fabricated zero-quantity batch.
export function receiptItemsForValidation(items) {
  return items.map(item=>({...item,expiryGroups:Number(item.receivedQty)>0?item.expiryGroups:[]}));
}
