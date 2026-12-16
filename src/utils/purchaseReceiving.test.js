import test from 'node:test';
import assert from 'node:assert/strict';
import { purchaseUnitCost } from './purchaseCost.js';
import { grnEntryIssue } from './grnValidation.js';
import { receiptProgress } from './receiptProgress.js';
import { prQuantityIssue } from './prQuantity.js';

const line = { productId: 'rice', receivedQty: 2, damagedQty: 0, remainingQty: 10, batchNumber: 'B-1', expiryDate: '' };
const entry = { invoiceNumber: 'INV-1', invoiceDate: '2026-12-07', receivedItems: [line] };
test('PO defaults keep missing or zero costs blank rather than estimating them from selling price', () => {
  assert.equal(purchaseUnitCost({ purchasePrice: 50, costPrice: 45, sellingPrice: 90 }), 50);
  assert.equal(purchaseUnitCost({ purchasePrice: 0, costPrice: 45 }), '');
  assert.equal(purchaseUnitCost({ sellingPrice: 100 }), '');
  assert.equal(purchaseUnitCost(undefined, 35), 35);
});
test('saved PO rate remains separate from later defaults and zero defaults are not offered', () => {
  const product = { purchasePrice: 50 };
  const poLine = { unitCost: 55 };
  product.purchasePrice = 60;
  assert.equal(purchaseUnitCost(product), 60);
  assert.equal(purchaseUnitCost({ purchasePrice: poLine.unitCost }, product.purchasePrice), 55);
  assert.equal(purchaseUnitCost({ purchasePrice: 0 }, product.purchasePrice), '');
});
test('missing invoice number and invalid invoice date target the appropriate custom field', () => {
  assert.equal(grnEntryIssue({ ...entry, invoiceNumber: ' ' }).field, 'invoiceNumber');
  assert.equal(grnEntryIssue({ ...entry, invoiceDate: '' }).field, 'invoiceDate');
  assert.equal(grnEntryIssue({ ...entry, invoiceDate: '2026-02-30' }).field, 'invoiceDate');
});
test('over-receipt targets the product and batch number entry is no longer required', () => {
  assert.deepEqual(grnEntryIssue({ ...entry, receivedItems: [{ ...line, receivedQty: 11 }] }), { field: 'receivedQty', productId: 'rice', message: 'Accepted plus damaged quantity cannot exceed 10 outstanding units.' });
  assert.equal(grnEntryIssue({ ...entry, receivedItems: [{ ...line, batchNumber: '' }] }), null);
});
test('valid accepted delivery and damaged-only delivery validate without native browser constraints', () => {
  assert.equal(grnEntryIssue(entry), null);
  assert.equal(grnEntryIssue({ ...entry, receivedItems: [{ ...line, receivedQty: 0, damagedQty: 2, batchNumber: '' }] }), null);
  assert.equal(grnEntryIssue({ ...entry, receivedItems: [{ ...line, receivedQty: 0 }] }).field, 'receivedQty');
});
test('invalid whole quantities and malformed expiry dates produce custom errors', () => {
  for (const receivedQty of [-1, 1.5, Infinity]) assert.equal(grnEntryIssue({ ...entry, receivedItems: [{ ...line, receivedQty }] }).field, 'receivedQty');
  assert.equal(grnEntryIssue({ ...entry, receivedItems: [{ ...line, expiryDate: '2026-02-30' }] }).field, 'expiryDate');
});

test('PR quantity rejects blank and zero at submission while accepting replacement text', () => {
  for (const requestedQty of ['', '0', 0, -1, '1.5', Infinity]) {
    assert.equal(prQuantityIssue([{ productId: 'rice', productName: 'Rice', requestedQty }]).productId, 'rice');
  }
  assert.equal(prQuantityIssue([{ requestedQty: '24' }]), null);
});

test('partial delivery needs no shortage justification and leaves the balance for a later receipt', () => {
  const firstReceipt = { ...line, receivedQty: 20, remainingQty: 30 };
  assert.equal(grnEntryIssue({ ...entry, notes: '', receivedItems: [firstReceipt] }), null);
  const poItems = [{ productId: 'rice', productName: 'Rice', orderQty: 30, receivedQty: 0, unitCost: 55 }];
  const first = receiptProgress(poItems, [firstReceipt]);
  assert.equal(first.status, 'PARTIALLY_RECEIVED');
  assert.equal(first.items[0].orderQty - first.items[0].receivedQty, 10);
  assert.equal(first.totalReceivedQty, 20);
  assert.equal(poItems[0].receivedQty, 0);
  const second = receiptProgress(first.items, [{ ...line, receivedQty: 10 }]);
  assert.equal(second.status, 'COMPLETED');
  assert.equal(second.totalReceivedQty, 30);
  assert.equal(second.items[0].unitCost, 55);
});

test('receipts reject stale over-receipts and duplicate lines; damage does not credit stock', () => {
  const items = [{ productId: 'rice', productName: 'Rice', orderQty: 30, receivedQty: 20 }];
  assert.throws(() => receiptProgress(items, [{ ...line, receivedQty: 11 }]), /exceeds the outstanding/);
  assert.throws(() => receiptProgress(items, [line, line]), /repeated product/);
  assert.throws(() => receiptProgress(items, [{ ...line, productId: 'unknown' }]), /Invalid/);
  const progress = receiptProgress(items, [{ ...line, receivedQty: 0, damagedQty: 3 }]);
  assert.equal(progress.totalReceivedQty, 20);
  assert.equal(progress.items[0].damagedQty, 3);
  assert.equal(progress.status, 'PARTIALLY_RECEIVED');
});
