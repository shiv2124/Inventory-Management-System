import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyReceiptGroup, receiptItemsForValidation } from './grnDraft.js';
import { grnEntryIssue } from './grnValidation.js';

test('a visible default MRP/expiry row does not fabricate stock or block damaged-only receiving',()=>{
  const items=[{productId:'a',remainingQty:30,receivedQty:0,damagedQty:2,expiryGroups:[emptyReceiptGroup()]},
    {productId:'b',remainingQty:30,receivedQty:0,damagedQty:0,expiryGroups:[emptyReceiptGroup()]}];
  const normalized=receiptItemsForValidation(items);
  assert.deepEqual(normalized.map(item=>item.expiryGroups),[[],[]]);
  assert.equal(items[0].expiryGroups.length,1);
  assert.equal(grnEntryIssue({invoiceNumber:'INV-1',invoiceDate:'2026-12-09',receivedItems:normalized}),null);
});

test('accepted stock still requires MRP and an exact split despite the new default row',()=>{
  const item={productId:'a',remainingQty:30,receivedQty:10,damagedQty:0,expiryGroups:[{quantity:10,mrp:'',expiryDate:''}]};
  const validate=()=>grnEntryIssue({invoiceNumber:'INV-1',invoiceDate:'2026-12-09',receivedItems:receiptItemsForValidation([item])});
  assert.match(validate().message,/MRP/);
  item.expiryGroups[0].mrp=32;assert.equal(validate(),null);
  item.expiryGroups[0].quantity=9;assert.match(validate().message,/equal the accepted/);
});
