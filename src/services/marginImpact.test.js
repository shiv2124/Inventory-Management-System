import test from 'node:test';
import assert from 'node:assert/strict';
import { marginPolicyAffectsProduct, normalizeMarginCandidate } from './marginImpact.js';

const categories = [{ id: 'dairy' }, { id: 'milk', parentId: 'dairy' }];
const product = { id: 'amul-milk', status: 'ACTIVE', categoryId: 'milk', departmentId: 'dairy' };

test('a product policy preview includes its product regardless of its current inherited source', () => {
  assert.equal(marginPolicyAffectsProduct('product_amul-milk', product, categories, 'store'), true);
  assert.equal(marginPolicyAffectsProduct('product_other', product, categories, 'store'), false);
});

test('store and category previews include fallback users and exclude more-specific overrides', () => {
  assert.equal(marginPolicyAffectsProduct('store', product, categories, 'store'), true);
  assert.equal(marginPolicyAffectsProduct('store', product, categories, 'Not configured'), true);
  assert.equal(marginPolicyAffectsProduct('store', product, categories, 'product_amul-milk'), false);
  assert.equal(marginPolicyAffectsProduct('category_dairy', product, categories, 'category_milk'), false);
  assert.equal(marginPolicyAffectsProduct('category_milk', product, categories, 'category_dairy'), true);
});

test('zero clears non-store overrides to reveal the next inherited policy', () => {
  assert.equal(normalizeMarginCandidate('product_amul-milk', '0'), null);
  assert.equal(normalizeMarginCandidate('category_milk', 0), null);
  assert.equal(normalizeMarginCandidate('product_amul-milk', 8), 8);
  assert.throws(() => normalizeMarginCandidate('store', 0), /greater than 0/);
});
