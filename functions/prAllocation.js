export const isApprovedPR = pr => ['APPROVED', 'PARTIALLY_APPROVED', 'PO_CREATED'].includes(pr?.status);

export function reviewPRLines(pr, reviews) {
  const invalid = (line, field, message) => {
    const error = new Error(`${line.productName}: ${message}`);
    error.productId = line.productId;
    error.field = field;
    throw error;
  };
  const lineReviews = {};
  let approved = 0;
  let changed = false;
  for (const line of pr.items || []) {
    const review = reviews?.[line.productId];
    const qty = review?.decision === 'APPROVE' ? Number(review.approvedQty) : 0;
    if (!review || !['APPROVE', 'REJECT'].includes(review.decision)) invalid(line, 'decision', 'choose Approve or Reject.');
    if (!Number.isFinite(qty) || (review.decision === 'APPROVE' && qty <= 0)) invalid(line, 'approvedQty', 'enter a positive approved quantity.');
    const reason = String(review.reason || '').trim();
    if (reason.length > 500) invalid(line, 'reason', 'keep the reason within 500 characters.');
    lineReviews[line.productId] = { decision: review.decision, approvedQty: qty, reason };
    approved += qty;
    changed ||= qty < Number(line.requestedQty);
  }
  return { lineReviews, status: approved === 0 ? 'REJECTED' : changed ? 'PARTIALLY_APPROVED' : 'APPROVED' };
}

export function prReservations(pr, orders = []) {
  // The transaction-maintained map is authoritative even when a PO subscription arrives later.
  if (pr?.poAllocations) return { ...pr.poAllocations };
  const reservations = { ...(pr?.poAllocations || {}) };
  orders.filter(po => po.prId === pr?.id).forEach(po => {
    if (['CANCELLED', 'REJECTED'].includes(po.status)) delete reservations[po.id];
    else reservations[po.id] = po.items || [];
  });
  return reservations;
}

export function prAllocation(pr, orders = [], excludePoId = null) {
  const reservations = prReservations(pr, orders);
  const lines = (pr?.items || []).map(line => {
    const requested = Number(line.requestedQty) || 0;
    const approved = pr?.lineReviews ? (pr.lineReviews[line.productId]?.decision === 'APPROVE' ? Number(pr.lineReviews[line.productId].approvedQty) || 0 : 0) : isApprovedPR(pr) ? requested : 0;
    let allocated = 0;
    Object.entries(reservations).forEach(([id, items]) => {
      if (id !== excludePoId) allocated += items.filter(item => item.productId === line.productId).reduce((sum, item) => sum + (Number(item.orderQty) || 0), 0);
    });
    const linkedItems = orders.filter(po => po.prId === pr?.id && !['DRAFT', 'CANCELLED', 'REJECTED'].includes(po.status)).flatMap(po => po.items || []).filter(item => item.productId === line.productId);
    const ordered = orders.filter(po => po.prId === pr?.id && ['ORDERED', 'PARTIALLY_RECEIVED', 'COMPLETED'].includes(po.status)).flatMap(po => po.items || []).filter(item => item.productId === line.productId).reduce((sum, item) => sum + Number(item.orderQty || 0), 0);
    const received = linkedItems.reduce((sum, item) => sum + Number(item.receivedQty || 0), 0);
    return { ...line, requested, approved, allocated, ordered, received, remaining: Math.max(0, approved - allocated) };
  });
  const requested = lines.reduce((sum, line) => sum + line.requested, 0);
  const allocated = lines.reduce((sum, line) => sum + line.allocated, 0);
  const approved = lines.reduce((sum, line) => sum + line.approved, 0);
  return { lines, requested, approved, allocated, remaining: lines.reduce((sum, line) => sum + line.remaining, 0),
    label: allocated <= 0 ? 'Awaiting purchasing' : allocated >= approved ? 'Fully allocated' : 'Partially allocated' };
}

export function reservePR(pr, poId, items) {
  if (!isApprovedPR(pr)) throw new Error('This requisition is not approved.');
  const available = prAllocation(pr, [], poId).lines;
  const seen = new Set();
  for (const item of items) {
    const line = available.find(line => line.productId === item.productId);
    if (!line || seen.has(item.productId) || !Number.isFinite(item.orderQty) || item.orderQty <= 0 || item.orderQty > line.remaining) {
      throw new Error(`${item.productName || item.productId}: quantity exceeds the unallocated PR balance (${line?.remaining || 0}). Refresh and review linked POs.`);
    }
    // Preserve saved legacy quantities, but never create a new split of an approved line.
    const saved = pr.poAllocations?.[poId]?.find(previous => previous.productId === item.productId);
    const unchangedLegacy = saved && Number(saved.orderQty) === item.orderQty;
    if (!unchangedLegacy && (line.allocated > 0 || item.orderQty !== line.approved)) {
      throw new Error(`${item.productName || item.productId}: use the full approved quantity (${line.approved}) in one supplier PO. Manage existing linked POs before reassigning this product.`);
    }
    seen.add(item.productId);
  }
  const poAllocations = { ...(pr.poAllocations || {}) };
  if (items.length) poAllocations[poId] = items;
  else delete poAllocations[poId];
  return { poAllocations, allocationPoId: poId };
}
