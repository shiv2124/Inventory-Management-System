import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesReceivingOrder, receivingProgress, RECEIVING_SORTS } from './receivingOrders.js';
import { sortList } from './listPagination.js';

const po = { id: 'a', poNumber: 'PO-2026-00022', supplierName: 'Surat Grocery', status: 'PARTIALLY_RECEIVED',
  items: [{ productId: 'rice', productName: 'Basmati Rice', sku: 'RICE-1KG', barcode: '890123', orderQty: 40, receivedQty: 20 },
    { productId: 'salt', productName: 'Salt', orderQty: 10, receivedQty: 10 }] };

test('search finds PO, supplier, product, barcode and SKU without case sensitivity', () => {
  for (const term of ['00022', 'SURAT', 'basmati', '890123', 'rice-1kg']) assert.equal(matchesReceivingOrder(po, term), true);
  assert.equal(matchesReceivingOrder(po, 'unrelated'), false);
  assert.equal(matchesReceivingOrder(po, 'CATALOG-SALT', 'ALL', new Map([['salt', { sku: 'CATALOG-SALT' }]])), true);
});

test('pending filters use actual received quantities and exclude completed or unapproved POs', () => {
  assert.deepEqual(receivingProgress(po), { ordered: 50, received: 30, remaining: 20 });
  assert.equal(matchesReceivingOrder(po, '', 'PARTIALLY_RECEIVED'), true);
  assert.equal(matchesReceivingOrder(po, '', 'NOT_RECEIVED'), false);
  const untouched = { ...po, items: po.items.map(item => ({ ...item, receivedQty: 0 })) };
  assert.equal(matchesReceivingOrder(untouched, '', 'NOT_RECEIVED'), true);
  assert.equal(matchesReceivingOrder(untouched, '', 'PARTIALLY_RECEIVED'), false);
  assert.equal(matchesReceivingOrder({ ...po, items: po.items.map(item => ({ ...item, receivedQty: item.orderQty })) }, ''), false);
  for (const status of ['COMPLETED', 'REJECTED', 'PENDING_APPROVAL']) assert.equal(matchesReceivingOrder({ ...po, status }, ''), false);
});

test('expected delivery sorts earliest first with unspecified last; order dates support Firestore timestamps', () => {
  const orders = [{ id: 'missing', createdAt: { seconds: 100 } },
    { id: 'later', expectedDeliveryDate: '2027-01-15', createdAt: { seconds: 300 } },
    { id: 'earlier', expectedDeliveryDate: '2027-01-10', createdAt: { seconds: 200 } }];
  assert.deepEqual(sortList(orders, RECEIVING_SORTS[0]).map(item => item.id), ['earlier', 'later', 'missing']);
  assert.deepEqual(sortList(orders, RECEIVING_SORTS[1]).map(item => item.id), ['missing', 'earlier', 'later']);
  assert.deepEqual(sortList(orders, RECEIVING_SORTS[2]).map(item => item.id), ['later', 'earlier', 'missing']);
});
