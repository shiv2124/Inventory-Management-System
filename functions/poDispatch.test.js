import test from 'node:test';
import assert from 'node:assert/strict';
import { purchaseOrderEmail, queueApprovedPO, processDispatch, retryDispatch } from './poDispatch.js';

class FakeDB {
  projectId = 'test-project';
  records = new Map();
  pending = Promise.resolve();
  doc(path) { return { path }; }
  put(path, value) { this.records.set(path, structuredClone(value)); }
  read(path) { return structuredClone(this.records.get(path)); }
  async runTransaction(callback) {
    const previous = this.pending;
    let release;
    this.pending = new Promise(resolve => { release = resolve; });
    await previous;
    const writes = [];
    try {
      const result = await callback({
        get: async ref => {
          assert.equal(writes.length, 0, 'Firestore transaction reads must precede writes');
          const data = this.read(ref.path);
          return { exists: data !== undefined, data: () => data };
        },
        create: (ref, value) => { assert.equal(this.records.has(ref.path), false); writes.push([ref.path, value]); },
        update: (ref, value) => { assert.equal(this.records.has(ref.path), true); writes.push([ref.path, { ...this.read(ref.path), ...value }]); },
      });
      writes.forEach(([path, value]) => this.put(path, value));
      return result;
    } finally { release(); }
  }
}

const po = { poNumber: 'PO-TEST-1', prId: 'pr1', status: 'ORDERED', supplierId: 'supplier1', supplierName: 'Supplier', approvedBy: 'Manager', paymentTerms: 'Net 15 Days', items: [{ productId: 'rice', productName: 'Rice <script>', sku: 'RICE', orderQty: 40, unitCost: 50 }] };
const supplier = { name: 'Supplier', status: 'ACTIVE', email: 'orders@supplier.com' };
const config = { apiKey: 'test-key-not-real', from: 'PulseStore <purchases@store.com>' };
const jobPath = 'purchase_order_dispatches/po1';
async function setup(order = po, vendor = supplier) {
  const db = new FakeDB(); db.put('purchase_orders/po1', order); db.put('suppliers/supplier1', vendor);
  await queueApprovedPO(db, 'po1'); return db;
}
const accepted = async () => ({ ok: true, json: async () => ({ id: 'provider-1' }) });

test('email contains approved quantities, totals and escaped supplier/product text', () => {
  const email = purchaseOrderEmail(po, supplier, config.from);
  assert.match(email.html, /Rice &lt;script&gt;/); assert.doesNotMatch(email.html, /Rice <script>/);
  assert.match(email.text, /40 ×/); assert.match(email.text, /2,000/);
  assert.throws(() => purchaseOrderEmail({ ...po, status: 'PENDING_APPROVAL' }, supplier, config.from));
  assert.throws(() => purchaseOrderEmail(po, { ...supplier, email: 'orders@supplier.example' }, config.from));
});
test('duplicate approval events and worker invocations send one message', async () => {
  const db = await setup(); await queueApprovedPO(db, 'po1');
  let sends = 0;
  const send = async () => { sends++; return accepted(); };
  await Promise.all([processDispatch(db, 'po1', config, send), processDispatch(db, 'po1', config, send)]);
  await processDispatch(db, 'po1', config, send);
  assert.equal(sends, 1); assert.equal(db.read(jobPath).status, 'SENT');
});
test('pending, rejected and direct POs do not create dispatch jobs', async () => {
  for (const order of [{ ...po, status: 'PENDING_APPROVAL' }, { ...po, status: 'REJECTED' }, { ...po, prId: null }]) {
    const db = await setup(order); assert.equal(db.read(jobPath), undefined);
  }
});
test('uncertain network outcome retries with identical payload and idempotency key', async () => {
  const db = await setup(), calls = [], now = Date.now();
  await processDispatch(db, 'po1', config, async (url, options) => { calls.push(options); throw new Error('timeout'); }, now);
  assert.equal(db.read(jobPath).status, 'RETRY');
  await processDispatch(db, 'po1', { ...config, from: 'changed@store.com' }, async (url, options) => { calls.push(options); return accepted(); }, now + 6 * 60000);
  assert.equal(calls[0].body, calls[1].body); assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key']);
  assert.equal(db.read(jobPath).status, 'SENT');
});
test('expired uncertain jobs require manual investigation instead of duplicate sending', async () => {
  const db = await setup(), now = Date.now();
  db.put(jobPath, { ...db.read(jobPath), firstAttemptAt: now - 24 * 3600000 });
  let sends = 0; await processDispatch(db, 'po1', config, async () => { sends++; return accepted(); }, now);
  assert.equal(sends, 0); assert.equal(db.read(jobPath).status, 'REVIEW_REQUIRED');
});
test('cancelled approval never dispatches', async () => {
  const db = await setup(); db.put('purchase_orders/po1', { ...po, status: 'CANCELLED' });
  await processDispatch(db, 'po1', config, () => { throw new Error('must not send'); });
  assert.equal(db.read(jobPath).status, 'CANCELLED');
});
test('invalid contacts fail visibly and authorized staff can retry after correction', async () => {
  const db = await setup(po, { ...supplier, email: 'orders@supplier.example' });
  await processDispatch(db, 'po1', config, () => { throw new Error('must not send'); });
  assert.equal(db.read(jobPath).status, 'FAILED'); assert.equal(db.read(jobPath).attempts, 0);
  db.put('users/staff', { roleId: 'purchaser', isActive: true }); db.put('roles/purchaser', { permissions: ['po_create'] });
  db.put('users/worker', { roleId: 'worker', isActive: true }); db.put('roles/worker', { permissions: [] });
  await assert.rejects(retryDispatch(db, 'worker', 'po1'), /permission/i);
  db.put('suppliers/supplier1', supplier); await retryDispatch(db, 'staff', 'po1');
  await processDispatch(db, 'po1', config, accepted); assert.equal(db.read(jobPath).status, 'SENT');
  await assert.rejects(retryDispatch(db, 'staff', 'po1'), /not be retried/);
});
test('missing credentials fail without calling the provider', async () => {
  const db = await setup(); await processDispatch(db, 'po1', { from: config.from }, () => { throw new Error('must not send'); });
  assert.equal(db.read(jobPath).status, 'FAILED'); assert.match(db.read(jobPath).lastError, /RESEND_API_KEY/);
});

test('authorized purchasing staff can queue an older approved PO once without recreating the order', async () => {
  const db = new FakeDB();
  db.put('purchase_orders/po1', po);
  db.put('suppliers/supplier1', supplier);
  db.put('users/staff', { roleId: 'purchaser', isActive: true });
  db.put('roles/purchaser', { permissions: ['po_create'] });
  await retryDispatch(db, 'staff', 'po1');
  assert.equal(db.read(jobPath).status, 'QUEUED');
  assert.equal(db.read(jobPath).supplier.email, supplier.email);
  assert.deepEqual(db.read('purchase_orders/po1'), po);
  await assert.rejects(retryDispatch(db, 'staff', 'po1'), /cannot be retried/);
  let sends = 0;
  await processDispatch(db, 'po1', config, async () => { sends++; return accepted(); });
  await processDispatch(db, 'po1', config, async () => { sends++; return accepted(); });
  assert.equal(sends, 1);
  await assert.rejects(retryDispatch(db, 'staff', 'po1'), /cannot be retried/);
});

test('manual queue rejects unauthorized users, unapproved POs and direct POs', async () => {
  const db = new FakeDB();
  db.put('purchase_orders/po1', po);
  db.put('users/worker', { roleId: 'worker', isActive: true });
  db.put('roles/worker', { permissions: [] });
  await assert.rejects(retryDispatch(db, 'worker', 'po1'), /permission/);
  db.put('users/admin', { roleId: 'role_admin', isActive: true });
  for (const order of [{ ...po, status: 'PENDING_APPROVAL' }, { ...po, status: 'REJECTED' }, { ...po, prId: null }]) {
    db.put('purchase_orders/po1', order);
    await assert.rejects(retryDispatch(db, 'admin', 'po1'));
    assert.equal(db.read(jobPath), undefined);
  }
});
