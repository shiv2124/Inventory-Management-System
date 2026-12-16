import { createHash, randomUUID } from 'node:crypto';

const approvedStatuses = ['ORDERED', 'PARTIALLY_RECEIVED', 'COMPLETED'];
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
const fail = (message, code = 'failed-precondition') => { throw Object.assign(new Error(message), { code }); };
export function validSupplierEmail(value) {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) && !/\.(example|invalid|test|localhost)$/i.test(value);
}
export function purchaseOrderEmail(po, supplier, from) {
  if (!approvedStatuses.includes(po.status)) fail('Only approved purchase orders can be sent.');
  if (supplier?.status !== 'ACTIVE') fail('The supplier is inactive. Update the supplier before retrying.');
  if (!validSupplierEmail(supplier.email?.trim())) fail('Enter a real supplier email address before retrying dispatch.');
  if (!from || !validSupplierEmail(from.includes('<') ? from.match(/<([^>]+)>/)?.[1] : from)) fail('Configure a verified PO_EMAIL_FROM sender on the backend.');
  if (!po.poNumber || !Array.isArray(po.items) || !po.items.length || po.items.length > 200) fail('The purchase order has invalid document details.');
  if (po.items.some(item => !Number.isFinite(item.orderQty) || item.orderQty <= 0 || !Number.isFinite(item.unitCost) || item.unitCost < 0)) fail('The purchase order contains invalid quantities or prices.');
  const total = po.items.reduce((sum, item) => sum + item.orderQty * item.unitCost, 0);
  const rows = po.items.map(item => `<tr><td>${escape(item.productName)}<br><small>${escape(item.sku || item.barcode)}</small></td><td>${item.orderQty}</td><td>${money(item.unitCost)}</td><td>${money(item.orderQty * item.unitCost)}</td></tr>`).join('');
  const html = `<html><body style="font:14px Arial,sans-serif;color:#172b4d;max-width:850px;margin:auto"><h1 style="font-size:24px">PulseStore</h1><h2>Purchase order ${escape(po.poNumber)}</h2><p>To: ${escape(supplier.name || po.supplierName)}</p><p>Supplier GSTIN: ${escape(po.supplierGstin || '—')}<br>PR: ${escape(po.prNumber || 'Direct PO')}<br>Payment terms: ${escape(po.paymentTerms || '—')}<br>Expected delivery: ${escape(po.expectedDeliveryDate || 'To be agreed')}</p><table cellpadding="10" cellspacing="0" border="1" style="border-collapse:collapse;width:100%"><thead><tr><th>Product / SKU</th><th>Quantity</th><th>Unit cost</th><th>Line total</th></tr></thead><tbody>${rows}</tbody></table><p><strong>Total: ${money(total)}</strong></p><p>Delivery notes: ${escape(po.deliveryNotes || '—')}</p><p>Approved by: ${escape(po.approvedBy || 'Purchase Manager')}</p><p>Please confirm availability and the expected delivery date with your purchasing contact. This message contains the approved purchase order.</p></body></html>`;
  const text = `PulseStore — Purchase order ${po.poNumber}\nSupplier: ${supplier.name || po.supplierName}\nPayment: ${po.paymentTerms || '—'}\nExpected delivery: ${po.expectedDeliveryDate || 'To be agreed'}\n${po.items.map(item => `${item.productName} (${item.sku || item.barcode || '—'}): ${item.orderQty} × ${money(item.unitCost)} = ${money(item.orderQty * item.unitCost)}`).join('\n')}\nTotal: ${money(total)}\nDelivery notes: ${po.deliveryNotes || '—'}\nPlease confirm availability with your purchasing contact.`;
  return { from, to: [supplier.email.trim()], subject: `Purchase order ${po.poNumber} — PulseStore`, html, text };
}

// One immutable dispatch job per approved PO. Firestore clients cannot create or modify jobs.
export async function queueApprovedPO(db, poId) {
  return db.runTransaction(async tx => {
    const poRef = db.doc(`purchase_orders/${poId}`), jobRef = db.doc(`purchase_order_dispatches/${poId}`);
    const [poSnap, job] = await Promise.all([tx.get(poRef), tx.get(jobRef)]);
    if (!poSnap.exists || !approvedStatuses.includes(poSnap.data().status) || !poSnap.data().prId || job.exists) return;
    const supplier = await tx.get(db.doc(`suppliers/${poSnap.data().supplierId}`));
    tx.create(jobRef, { poId, poNumber: poSnap.data().poNumber, status: 'QUEUED', nextAttemptAt: 0, attempts: 0, createdAt: new Date().toISOString(), order: poSnap.data(), supplier: supplier.exists ? supplier.data() : null, lastError: '' });
  });
}

export async function processDispatch(db, poId, config, send = fetch, now = Date.now()) {
  const ref = db.doc(`purchase_order_dispatches/${poId}`), token = randomUUID();
  const job = await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    const data = snap.data();
    if (!['QUEUED', 'RETRY', 'SENDING'].includes(data.status)) return null;
    if (data.status === 'SENDING' && data.leaseUntil > now) return null;
    if (data.nextAttemptAt > now) return null;
    const po = await tx.get(db.doc(`purchase_orders/${poId}`));
    if (!po.exists || !approvedStatuses.includes(po.data().status)) { tx.update(ref, { status: 'CANCELLED', lastError: 'Order is no longer approved for dispatch.' }); return null; }
    // Resend retains idempotency keys for 24 hours. Never risk a fresh send after uncertainty.
    if (data.firstAttemptAt && now - data.firstAttemptAt >= 23 * 60 * 60 * 1000) { tx.update(ref, { status: 'REVIEW_REQUIRED', lastError: 'Retry window expired. Check the email provider before any manual resend.' }); return null; }
    let payload = data.payload;
    try {
      if (!config.apiKey) fail('Configure the RESEND_API_KEY backend secret.');
      payload ||= purchaseOrderEmail(data.order, data.supplier, config.from);
    } catch (error) { tx.update(ref, { status: 'FAILED', lastError: error.message }); return null; }
    const firstAttemptAt = data.firstAttemptAt || now;
    tx.update(ref, { status: 'SENDING', payload, firstAttemptAt, attempts: data.attempts + 1, leaseToken: token, leaseUntil: now + 10 * 60 * 1000, nextAttemptAt: now + 10 * 60 * 1000, lastError: '' });
    return { ...data, payload, firstAttemptAt, attempts: data.attempts + 1 };
  });
  if (!job) return;
  async function finish(patch) {
    await db.runTransaction(async tx => {
      const latest = await tx.get(ref);
      if (latest.exists && latest.data().leaseToken === token && latest.data().status === 'SENDING') tx.update(ref, { ...patch, updatedAt: new Date().toISOString(), leaseUntil: 0 });
    });
  }
  try {
    const key = createHash('sha256').update(`po-dispatch/${db.projectId || 'pulsestore'}/${poId}`).digest('hex');
    const response = await send('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify(job.payload), signal: AbortSignal.timeout(30000) });
    const result = await response.json();
    if (!response.ok) {
      const retryable = response.status === 429 || response.status >= 500 || (response.status === 409 && result.name === 'concurrent_idempotent_requests');
      await finish({ status: retryable && job.attempts < 7 ? 'RETRY' : 'FAILED', nextAttemptAt: now + Math.min(60, 2 ** job.attempts) * 60000, lastError: retryable ? (job.attempts < 7 ? 'Email service is temporarily unavailable. Automatic retry is scheduled.' : 'Automatic retries are exhausted. Review the email service and retry within the safe window.') : `Email service rejected dispatch (${response.status}). Check sender configuration and supplier email.` });
      return;
    }
    if (!result.id) throw new Error('Email acceptance could not be confirmed.');
    await finish({ status: 'SENT', providerMessageId: result.id, recipient: job.payload.to[0], sentAt: new Date().toISOString(), lastError: '' });
  } catch {
    await finish({ status: job.attempts < 7 ? 'RETRY' : 'FAILED', nextAttemptAt: now + 5 * 60000, lastError: 'Email acceptance could not be confirmed. Retry uses the same message identifier to prevent duplicate sending.' });
  }
}

export async function retryDispatch(db, uid, poId) {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(poId || '')) fail('Invalid purchase order.', 'invalid-argument');
  return db.runTransaction(async tx => {
    const profile = await tx.get(db.doc(`users/${uid}`));
    if (!profile.exists) fail('Staff profile not found.', 'permission-denied');
    const user = profile.data();
    const role = await tx.get(db.doc(`roles/${user.roleId}`));
    if (user.roleId !== 'role_admin' && (!(user.isActive === true || user['isActive '] === true) || user.isActive === false || !role.exists || !role.data().permissions?.some(p => ['po_create', 'po_approve'].includes(p)))) fail('Purchase permission is required.', 'permission-denied');
    const ref = db.doc(`purchase_order_dispatches/${poId}`);
    const po = await tx.get(db.doc(`purchase_orders/${poId}`)), job = await tx.get(ref);
    if (!po.exists || !approvedStatuses.includes(po.data().status)) fail('Only approved POs can be dispatched.');
    if (!job.exists) {
      if (!po.data().prId) fail('Automatic supplier email applies to PR-linked purchase orders.');
      const supplier = await tx.get(db.doc(`suppliers/${po.data().supplierId}`));
      tx.create(ref, { poId, poNumber: po.data().poNumber, status: 'QUEUED', nextAttemptAt: 0, attempts: 0,
        createdAt: new Date().toISOString(), queuedByUid: uid, order: po.data(), supplier: supplier.exists ? supplier.data() : null, lastError: '' });
      return;
    }
    const data = job.data();
    if (!['FAILED', 'RETRY'].includes(data.status)) fail('This dispatch cannot be retried. Sent messages are not resent.');
    if (data.firstAttemptAt && Date.now() - data.firstAttemptAt >= 23 * 60 * 60 * 1000) fail('Check the email provider before manually resending; the safe retry window has expired.');
    const supplier = !data.firstAttemptAt ? await tx.get(db.doc(`suppliers/${po.data().supplierId}`)) : null;
    tx.update(ref, { status: 'QUEUED', nextAttemptAt: 0, lastError: '', ...(supplier ? { supplier: supplier.exists ? supplier.data() : null } : {}) });
  });
}
