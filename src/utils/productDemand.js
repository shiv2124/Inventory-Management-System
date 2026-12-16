import { isApprovedPR, prAllocation } from './prAllocation';

// Separate demand from purchasing commitments; approved PR balances exclude their linked POs.
export function productDemand(productId, currentPRId, requisitions = [], orders = []) {
  const stages = { pendingRequests: [], returnedRequests: [], approvedRequests: [], draftOrders: [], pendingOrders: [], returnedOrders: [], incomingOrders: [] };
  for (const pr of requisitions) {
    if (pr.id === currentPRId) continue;
    const line = pr.items?.find(item => item.productId === productId);
    if (!line) continue;
    let stage, quantity;
    if (pr.status === 'PENDING_APPROVAL') { stage = 'pendingRequests'; quantity = Number(line.requestedQty) || 0; }
    else if (pr.status === 'CHANGES_REQUESTED') { stage = 'returnedRequests'; quantity = Number(line.requestedQty) || 0; }
    else if (isApprovedPR(pr)) { stage = 'approvedRequests'; quantity = prAllocation(pr, orders).lines.find(item => item.productId === productId)?.remaining || 0; }
    if (stage && quantity > 0) stages[stage].push({ id: pr.id, number: pr.prNumber, quantity, by: pr.createdBy, status: pr.status });
  }
  for (const po of orders) {
    const stage = po.status === 'DRAFT' ? 'draftOrders' : po.status === 'PENDING_APPROVAL' ? 'pendingOrders' : po.status === 'CHANGES_REQUESTED' ? 'returnedOrders' : ['ORDERED', 'PARTIALLY_RECEIVED'].includes(po.status) ? 'incomingOrders' : null;
    if (!stage) continue;
    const quantity = (po.items || []).filter(item => item.productId === productId).reduce((sum, line) => sum + Math.max(0, Number(line.orderQty || 0) - Number(line.receivedQty || 0)), 0);
    if (quantity > 0) stages[stage].push({ id: po.id, number: po.poNumber, quantity, by: po.supplierName, status: po.status });
  }
  return Object.fromEntries(Object.entries(stages).map(([key, documents]) => [key, { documents, count: documents.length, quantity: documents.reduce((sum, doc) => sum + doc.quantity, 0) }]));
}
