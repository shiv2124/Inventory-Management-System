import { supplierProductIds } from './supplierProducts.js';

export function eligiblePRLines(lines) {
  return lines.filter(line => line.approved > 0 && line.remaining === line.approved);
}
export function commonPRSupplier(lines, suppliers, preferredId = '') {
  const needed = eligiblePRLines(lines);
  if (!needed.length) return null;
  const matches = suppliers.filter(s => s.status === 'ACTIVE' && needed.every(line => supplierProductIds(s).includes(line.productId)));
  return matches.find(s => s.id === preferredId) || matches[0] || null;
}
// A requisition is usable in the PO source selector when at least one
// remaining approved line can be supplied by an active supplier. Lines that
// have no supplier stay visible in the preparation view, but do not make a
// fully-consumed/unsupplied PR selectable.
export function hasEligiblePRLines(lines, suppliers) {
  const active = suppliers.filter(s => s.status === 'ACTIVE');
  return eligiblePRLines(lines).some(line => active.some(s => supplierProductIds(s).includes(line.productId)));
}
export function firstPRSupplier(lines, suppliers, preferredId = '') {
  const eligible = eligiblePRLines(lines);
  const matches = suppliers.filter(s => s.status === 'ACTIVE' && eligible.some(line => supplierProductIds(s).includes(line.productId)));
  return matches.find(s => s.id === preferredId) || matches[0] || null;
}
export function suggestedAssignments(lines, suppliers) {
  const common = commonPRSupplier(lines, suppliers);
  return Object.fromEntries(eligiblePRLines(lines).flatMap(line => {
    const supplier = common || suppliers.find(s => s.status === 'ACTIVE' && supplierProductIds(s).includes(line.productId));
    return supplier ? [[line.productId, { supplierId: supplier.id }]] : [];
  }));
}
