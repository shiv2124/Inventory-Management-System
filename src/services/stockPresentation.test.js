import test from 'node:test';
import assert from 'node:assert/strict';
import {stockAttention,availabilitySummary,attentionProducts,attentionDestination} from './stockPresentation.js';

const product={id:'milk',stockQuantity:100,sellableQuantity:60,pricingPendingQuantity:25,blockedQuantity:10,unallocatedQuantity:5};
const view={summary:{physical:100,sellable:60,pending:25,blocked:10,unallocated:5},layers:[
  {quantity:15,availability:'pending',issues:['MRP_CONFLICT','LOW_MARGIN','LOW_MARGIN']},
  {quantity:10,availability:'pending',issues:['COST_MISSING']},
  {quantity:60,availability:'sellable',issues:['READY']},
  {quantity:10,availability:'blocked',issues:['BLOCKED']},
  {quantity:0,availability:'pending',issues:['PRICE_MISSING']},
]};
test('five distinct attention reasons retain quantities without double counting physical stock',()=>{
 const issues=stockAttention(product,view);
 assert.deepEqual(issues.map(i=>[i.key,i.quantity]),[['MRP_CONFLICT',15],['LOW_MARGIN',15],['COST_MISSING',10],['BLOCKED',10],['UNALLOCATED',5]]);
 assert.equal(issues.length,5);
 assert.deepEqual(availabilitySummary(product,view),view.summary);
 assert.equal(Object.values(view.summary).slice(1).reduce((a,b)=>a+b),100);
});
test('pending summary without financial diagnosis stays generic',()=>{
 const issues=stockAttention(product,{summary:view.summary,layers:[]});
 assert.deepEqual(issues.map(i=>i.key),['AWAITING_VERIFICATION','BLOCKED','UNALLOCATED']);
 assert.equal(issues[0].quantity,25);
});
test('notification destinations respect existing stock and financial permissions',()=>{
 const can=(...allowed)=>permission=>allowed.includes(permission);
 const pending={availability:'pending'};
 assert.equal(attentionDestination(product.id,pending,can('stock_view')).to,'/inventory/stock?product=milk&availability=pending');
 assert.match(attentionDestination(product.id,pending,can('pricing_view')).to,/product=milk/);
 assert.equal(attentionDestination(product.id,pending,can('pricing_view')).label,'View pricing');
 assert.equal(attentionDestination(product.id,pending,can('pricing_approve')).label,'Review pricing');
 assert.equal(attentionDestination(product.id,{availability:'blocked'},can('pricing_view')),null);
 assert.equal(attentionDestination(product.id,{availability:'blocked'},can('stock_view')).label,'View blocked stock');
 assert.equal(attentionDestination(product.id,{availability:'unallocated'},can('stock_view')).label,'View incomplete stock');
 assert.deepEqual(attentionProducts([{product,view}],can()),[]);
 assert.equal(attentionProducts([{product,view}],can('stock_view'))[0].issues.length,5);
});
