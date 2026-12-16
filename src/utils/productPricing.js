import { purchaseCostIssue } from './purchaseCost.js';
export function productPriceErrors({ purchasePrice, mrp, sellingPrice }, requireSelling = true) {
  const present = value => value !== undefined && value !== null && String(value).trim() !== '';
  const errors = {};
  if(requireSelling){const issue=purchaseCostIssue(purchasePrice);if(issue)errors.purchasePrice=issue;}
  const prices = { purchasePrice, mrp, sellingPrice };
  for (const [field, value] of Object.entries(prices)) {
    if (present(value) && (!Number.isFinite(Number(value)) || Number(value) < 0)) errors[field] = 'Enter a valid non-negative amount.';
  }
  if ((requireSelling && !present(sellingPrice)) || (present(sellingPrice) && Number(sellingPrice) <= 0)) errors.sellingPrice = 'Selling price must be greater than zero.';
  if (present(mrp) && Number(mrp) === 0) errors.mrp = 'Enter a positive MRP, or leave it blank if not applicable.';
  if (present(purchasePrice) && present(mrp) && Number(mrp) > 0 && Number(purchasePrice) > Number(mrp)) {
    errors.mrp = 'MRP cannot be lower than purchase cost.';
  }
  if (present(sellingPrice) && present(purchasePrice) && Number(sellingPrice) < Number(purchasePrice)) errors.sellingPrice = 'Selling price cannot be lower than purchase cost.';
  if (present(sellingPrice) && present(mrp) && Number(mrp) > 0 && Number(sellingPrice) > Number(mrp)) errors.sellingPrice = 'Selling price cannot exceed the printed MRP.';
  return errors;
}

export function purchasePriceIssue(items, products) {
  for (const item of items) {
    const product = products.find(product => product.id === item.productId);
    if (!product) return 'A selected product is no longer available. Refresh the catalog.';
    const costIssue=purchaseCostIssue(item.unitCost);if(costIssue)return `${product.name}: ${costIssue}`;
    const error = Object.values(productPriceErrors({ purchasePrice: item.unitCost, mrp: (item.mrp ?? product.mrp) || '', sellingPrice: item.sellingPrice ?? product.sellingPrice }))[0];
    if (error) return `${product.name}: ${error}`;
  }
  return '';
}
