// Pending catalog entries are usable in proposals, but never in the live catalog.
export function catalogDependencyIssue(type, data, categories, brands, requireActive = true) {
  const check = (entry, label) => {
    if (!entry) return `${label} is missing or was rejected. Choose another entry.`;
    if (entry.status === 'REJECTED') return `${label} was rejected. Choose another entry.`;
    if (requireActive && entry.status !== 'ACTIVE') return `Approve ${label.toLowerCase()} first.`;
    return '';
  };
  if (type === 'SUBCATEGORY' || (type === 'CATEGORY' && data.parentId)) {
    const parent = categories.find(c => c.id === data.parentId);
    return check(parent, 'Parent category') || (parent?.parentId ? 'Parent must be a root category.' : '');
  }
  if (type !== 'PRODUCT') return '';
  if (typeof data.sku !== 'string' || !data.sku.trim()) return 'SKU code is required.';
  const selected = categories.find(c => c.id === data.categoryId);
  let issue = check(selected, 'Selected category');
  if (issue) return issue;
  const rootId = selected.parentId || selected.id;
  if (data.departmentId && data.departmentId !== rootId) return 'Category and sub-category do not match.';
  if (data.subCategoryId && data.subCategoryId !== selected.id) return 'Selected sub-category does not match the product category.';
  if (selected.parentId) {
    const parent = categories.find(c => c.id === selected.parentId);
    issue = check(parent, 'Parent category');
    if (issue) return issue;
    if (parent.parentId) return 'Parent must be a root category.';
  }
  if (data.brand && data.brand.toLowerCase() !== 'store brand') {
    const brand = data.brandId
      ? brands.find(b => b.id === data.brandId)
      : brands.find(b => b.name.trim().toLowerCase() === data.brand.trim().toLowerCase());
    issue = check(brand, 'Selected brand');
    if (issue) return issue;
    if (brand.name !== data.brand) return 'Selected brand has changed. Select it again.';
  }
  return '';
}

// Build the update from explicitly editable fields, never stock, identity or status.
export function productEditPatch(fields, canDetails) {
  const allowed = [
    ...(canDetails ? ['name', 'brand', 'brandId', 'categoryId', 'departmentId', 'subCategoryId', 'barcode', 'sku', 'unit', 'gstPercent', 'returnable', 'stockRotation', 'reorderLevel', 'preferredOrderQty'] : []),

  ];
  return Object.fromEntries(allowed.filter(key => fields[key] !== undefined).map(key => [key, fields[key]]));
}
