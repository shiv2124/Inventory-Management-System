import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewPRLines, reservePR, prAllocation } from './prAllocation.js';
import { commonPRSupplier, suggestedAssignments, eligiblePRLines } from './prSupplierSelection.js';

const request = { id: 'pr', items: [{ productId: 'rice', productName: 'Rice', requestedQty: 30 }] };
test('manager can increase a PR and the full approved quantity carries into its PO', () => {
  const pr = { ...request, ...reviewPRLines(request, { rice: { decision: 'APPROVE', approvedQty: 40 } }) };
  assert.equal(pr.status, 'APPROVED');
  const allocation = reservePR(pr, 'po', [{ productId: 'rice', orderQty: 40 }]);
  assert.equal(allocation.poAllocations.po[0].orderQty, 40);
});
test('reduction and rejection need no reason; approval still requires a positive finite quantity', () => {
  assert.equal(reviewPRLines(request, { rice: { decision: 'APPROVE', approvedQty: 20 } }).status, 'PARTIALLY_APPROVED');
  assert.equal(reviewPRLines(request, { rice: { decision: 'REJECT' } }).status, 'REJECTED');
  for (const approvedQty of [0, -1, Infinity, NaN]) assert.throws(() => reviewPRLines(request, { rice: { decision: 'APPROVE', approvedQty } }));
});
test('a rejected PO does not consume the approved PR balance or count as ordered', () => {
  const pr = { ...request, status: 'APPROVED' };
  const progress = prAllocation(pr, [{ id: 'po', prId: 'pr', status: 'REJECTED', items: [{ productId: 'rice', orderQty: 30 }] }]);
  assert.equal(progress.remaining, 30);
  assert.equal(progress.lines[0].allocated, 0);
  assert.equal(progress.lines[0].ordered, 0);
});

test('replacing a rejected supplier PO reuses its PR and preserves the other supplier allocation', () => {
  const items = [['pears', 20], ['shampoo', 15], ['surf', 16], ['vim', 14], ['colgate', 20], ['dove', 10]]
    .map(([productId, requestedQty]) => ({ productId, requestedQty, productName: productId }));
  const vendorLines = items.slice(0, 4).map(item => ({ productId: item.productId, orderQty: item.requestedQty }));
  const otherLines = items.slice(4).map(item => ({ productId: item.productId, orderQty: item.requestedQty }));
  const pr = { id: 'personal', status: 'APPROVED', items, poAllocations: { navsari: otherLines } };
  const orders = [{ id: 'rejected', prId: pr.id, status: 'REJECTED', items: vendorLines }, { id: 'navsari', prId: pr.id, status: 'ORDERED', items: otherLines }];
  const ready = eligiblePRLines(prAllocation(pr, orders).lines);
  assert.deepEqual(ready.map(item => item.productId), ['pears', 'shampoo', 'surf', 'vim']);
  const replacement = reservePR(pr, 'replacement', vendorLines);
  assert.deepEqual(replacement.poAllocations.navsari, otherLines);
  assert.deepEqual(replacement.poAllocations.replacement, vendorLines);
  assert.throws(() => reservePR(pr, 'duplicate', otherLines), /quantity exceeds/);
});
const lines = [{ productId: 'rice', approved: 40, remaining: 40 }, { productId: 'salt', approved: 20, remaining: 20 }];
const suppliers = [{ id: 'unrelated', status: 'ACTIVE', productIds: ['soap'] }, { id: 'rice', status: 'ACTIVE', productIds: ['rice'] }, { id: 'both', status: 'ACTIVE', productIds: ['rice', 'salt'] }];
test('source PR selects a supplier covering every product instead of the unrelated current supplier', () => {
  assert.equal(commonPRSupplier(lines, suppliers, 'unrelated').id, 'both');
  assert.deepEqual(suggestedAssignments(lines, suppliers), { rice: { supplierId: 'both' }, salt: { supplierId: 'both' } });
});
test('mixed suppliers preserve every eligible product; inactive, missing and already allocated products are not selected', () => {
  const vendors = [suppliers[1], { id: 'salt', status: 'ACTIVE', productIds: ['salt'] }, { id: 'off', status: 'INACTIVE', productIds: ['rice', 'salt'] }];
  assert.equal(commonPRSupplier(lines, vendors), null);
  assert.deepEqual(suggestedAssignments(lines, vendors), { rice: { supplierId: 'rice' }, salt: { supplierId: 'salt' } });
  assert.deepEqual(suggestedAssignments([...lines, { productId: 'missing', approved: 5, remaining: 5 }, { productId: 'rice', approved: 10, remaining: 0 }], []), {});
  assert.deepEqual(suggestedAssignments([{ productId: 'rice', approved: 40, remaining: 0 }], vendors), {});
});
