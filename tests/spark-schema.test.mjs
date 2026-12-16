import test from 'node:test';
import assert from 'node:assert/strict';
import {sparkGuardLayerReady} from '../src/services/sparkSchema.js';

test('checkout layer eligibility requires a matching, unexpired Firestore sale guard',()=>{
  const approval={status:'READY',batchId:'batch-1',priceVersion:4,epoch:'epoch-2'};
  const guard={priceVersion:4,epoch:'epoch-2',layers:{layerA:{status:'READY',batchId:'batch-1',priceVersion:4,epoch:'epoch-2',expiresAt:2000,minimumSalePricePaise:4500}}};
  assert.equal(sparkGuardLayerReady(approval,'layerA',guard,1000),true);
  assert.equal(sparkGuardLayerReady(approval,'layerB',guard,1000),false);
  assert.equal(sparkGuardLayerReady(approval,'layerA',{...guard,priceVersion:3},1000),false);
  assert.equal(sparkGuardLayerReady(approval,'layerA',guard,2001),false);
});
