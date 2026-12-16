export function supplierProductIds(supplier) {
  return Array.isArray(supplier?.productIds) ? [...new Set(supplier.productIds.filter(id => typeof id === 'string' && id))] : [];
}

export function supplierProductCategory(product, categories) {
  let category = categories.find(item => item.id === product.categoryId) || categories.find(item => item.id === product.departmentId);
  const seen = new Set();
  while (category?.parentId && !seen.has(category.id)) {
    seen.add(category.id);
    const parent = categories.find(item => item.id === category.parentId);
    if (!parent) break;
    category = parent;
  }
  return category;
}

export function supplierProductMetadata(productIds, products, categories, brands) {
  const selected = new Set(productIds);
  const supplied = products.filter(product => selected.has(product.id));
  const names = values => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return {
    brands: names(supplied.map(product => brands.find(brand => brand.id === product.brandId)?.name || product.brand)),
    categories: names(supplied.map(product => supplierProductCategory(product, categories)?.name)),
  };
}

export function supplierOrderIssue(supplier, items) {
  if (!supplier || supplier.status !== 'ACTIVE') return 'Select an active supplier.';
  const allowed = new Set(supplierProductIds(supplier));
  if (!allowed.size) return 'No products are assigned to this supplier. Edit the supplier and select Supplied Products before creating a PO.';
  const invalid = items.filter(item => !allowed.has(item.productId));
  if (invalid.length) return `This supplier does not supply: ${invalid.map(item => item.productName || item.productId).join(', ')}. Remove these items or choose a supplier that supplies them.`;
  return '';
}
