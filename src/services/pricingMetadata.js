// Mutation metadata is limited to the products involved in this action. Display
// providers already hold the permitted catalog; no persistent financial cache.
export async function loadPricingMetadata(data, read, canReadPolicies) {
  const lines = [data.productId,
    ...(Array.isArray(data.receivedItems) ? data.receivedItems.map(l => l.productId) : []),
    ...(Array.isArray(data.lines) ? data.lines.map(l => l.productId) : []),
    ...(Array.isArray(data.returns) ? data.returns.map(l => l.productId) : []),
  ];
  const ids = [...new Set(lines.filter(id => typeof id === 'string' && /^[\w-]{1,128}$/.test(id)))];
  const products = (await Promise.all(ids.map(id => read(`products/${id}`)))).filter(Boolean);
  const categoryIds = new Set(products.flatMap(p => [p.categoryId, p.departmentId]).filter(Boolean));
  const categories = (await Promise.all([...categoryIds].map(id => read(`categories/${id}`)))).filter(Boolean);
  const parents = [...new Set(categories.map(c => c.parentId).filter(id => id && !categoryIds.has(id)))];
  categories.push(...(await Promise.all(parents.map(id => read(`categories/${id}`)))).filter(Boolean));
  const scopes = [...new Set(['store', ...ids.map(id => `product_${id}`), ...categories.map(c => `category_${c.id}`)])];
  const [prices, versions, policies] = await Promise.all([
    Promise.all(ids.map(id => read(`pricing_versions/${id}`))),
    Promise.all([...scopes, '__epoch'].map(id => read(`margin_policy_versions/${id}`))),
    canReadPolicies ? Promise.all(scopes.map(id => read(`margin_policies/${id}`))) : [],
  ]);
  return {categories, pricing_versions:prices.filter(Boolean), margin_policy_versions:versions.filter(Boolean), margin_policies:policies.filter(Boolean)};
}

// One authoritative SDK read per document per transaction attempt. The map is
// discarded on every retry; it never substitutes a display snapshot for a read.
export function transactionDocumentReader(transaction, reference) {
  const reads = new Map();
  return path => {
    if (!reads.has(path)) reads.set(path, transaction.get(reference(path)));
    return reads.get(path);
  };
}
