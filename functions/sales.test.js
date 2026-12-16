import test from 'node:test';
import assert from 'node:assert/strict';
import { permitted } from './sales.js';

test('POS billing implies only the read permissions needed to prepare a bill', () => {
  const cashier = { roleId: 'role_cashier', permissions: ['pos_billing'] };
  for (const permission of ['products_view', 'selling_price_view', 'mrp_view']) {
    assert.equal(permitted(cashier, permission), true, `${permission} should be implied by POS billing`);
  }
  assert.equal(permitted(cashier, 'products_view_cost'), false);
  assert.equal(permitted(cashier, 'margin_manage'), false);
  assert.equal(permitted(cashier, 'pos_billing'), true);
});

test('non-cashier roles do not receive the POS read permissions implicitly', () => {
  const worker = { roleId: 'role_worker', permissions: ['products_view'] };
  assert.equal(permitted(worker, 'selling_price_view'), false);
  assert.equal(permitted(worker, 'mrp_view'), false);
});
