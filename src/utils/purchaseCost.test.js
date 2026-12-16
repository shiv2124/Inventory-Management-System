import test from 'node:test';
import assert from 'node:assert/strict';
import { purchaseCostIssue, receiptLayerUnitCostPaise } from './purchaseCost.js';
import { stockEligibility } from '../../functions/pricingPolicy.js';

test('purchase costs reject blank, zero, negative and invalid precision values',()=>{
  for(const value of ['', ' ', null, undefined,0,'0','0.00',-1,'-3',NaN,Infinity,true,'2.345'])assert.ok(purchaseCostIssue(value),String(value));
  for(const value of [0.01,'0.01',1,28.5,'28.50'])assert.equal(purchaseCostIssue(value),'');
});

test('missing purchase costs remain missing instead of becoming free stock',()=>{
  const group={mrpPaise:5000,expiryDate:'2027-01-01'};
  for(const unitCostPaise of [null,undefined,0,NaN])assert.equal(stockEligibility({unitCostPaise},group,4500,{minimum:10},'2026-12-10'),'COST_MISSING');
});

test('existing-stock demo layers use their own protected costs, leaving historical PO cost unchanged',()=>{
  const layer={productId:'soap',costSource:'EXISTING_STOCK_SETUP'},po={items:[{productId:'soap',unitCost:1}]};
  assert.equal(receiptLayerUnitCostPaise('layer',layer,po,{layer:{unitCostPaise:5200}}),5200);
  assert.equal(receiptLayerUnitCostPaise('layer',layer,po,{}),null);
  assert.equal(po.items[0].unitCost,1);
  assert.equal(receiptLayerUnitCostPaise('layer',{productId:'soap'},po),100);
});
