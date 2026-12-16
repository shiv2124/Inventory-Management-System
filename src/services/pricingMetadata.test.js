import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPricingMetadata,transactionDocumentReader} from './pricingMetadata.js';

test('single-product metadata reads are independent of unrelated catalog size',async()=>{
  const records={'products/milk':{id:'milk',categoryId:'fresh',departmentId:'dairy'},'categories/fresh':{id:'fresh',parentId:'dairy'},'categories/dairy':{id:'dairy'},'pricing_versions/milk':{id:'milk',version:1}};
  for(let i=0;i<500;i++)records[`categories/unrelated${i}`]={id:`unrelated${i}`};
  const reads=[];
  const metadata=await loadPricingMetadata({productId:'milk'},async path=>{reads.push(path);return records[path];},true);
  assert.equal(metadata.categories.length,2);
  assert.equal(reads.length,13); // product + 2 categories + price + 5 versions + 4 policies
  assert.equal(new Set(reads).size,reads.length);
  assert.ok(reads.every(path=>!path.includes('unrelated')));
  assert.deepEqual(metadata.pricing_versions,[records['pricing_versions/milk']]);
});

test('multi-line metadata deduplicates products/categories and never requests hidden policies',async()=>{
  const reads=[];
  const records={'products/a':{id:'a',categoryId:'milk'},'products/b':{id:'b',categoryId:'milk'},'categories/milk':{id:'milk',parentId:'dairy'},'categories/dairy':{id:'dairy'}};
  const result=await loadPricingMetadata({receivedItems:[{productId:'a'},{productId:'a'},{productId:'b'}]},async path=>{reads.push(path);return records[path];},false);
  assert.equal(reads.filter(p=>p==='products/a').length,1);
  assert.equal(reads.filter(p=>p==='categories/milk').length,1);
  assert.equal(reads.filter(p=>p.startsWith('margin_policies/')).length,0);
  assert.equal(result.categories.length,2);
  assert.deepEqual(result.margin_policies,[]);
});

test('each transaction attempt reads a document once even across concurrent receipt layers',async()=>{
  let calls=0;
  const transaction={get:async path=>{calls++;return {path,version:calls};}};
  const read=transactionDocumentReader(transaction,path=>path);
  const values=await Promise.all(Array.from({length:10},()=>read('product_costs/milk')));
  assert.equal(calls,1);
  assert.ok(values.every(v=>v===values[0]));
  const retry=transactionDocumentReader(transaction,path=>path);
  assert.equal((await retry('product_costs/milk')).version,2);
});
