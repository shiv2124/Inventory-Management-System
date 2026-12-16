import { comparableProductName } from './productAliases.js';

// Keep this normalization identical to uniquePart() in firestore.rules.
// Match complete names, never fuzzy matches: 500ml and 1L remain different products.
export const normalizedName = value => String(value ?? '').replace(/[ \t\r\n]+/g, ' ').trim().toLowerCase();
const keyPart = value => normalizedName(value).replaceAll('%', '%25').replaceAll('/', '%2f').replaceAll('|', '%7c');
export const identityField = (collectionName, key) => collectionName === 'categories' ? 'name' : key.split('|')[1];

export const CATALOG_TYPES = ['PRODUCT', 'CATEGORY', 'SUBCATEGORY', 'BRAND'];
export const proposalPermission = type => ({ PRODUCT: 'products_propose', CATEGORY: 'categories_propose', SUBCATEGORY: 'subcategories_propose', BRAND: 'brands_propose' })[type];

export function identityKeys(collectionName, data) {
  if (!normalizedName(data?.name)) throw new Error('Name is required.');
  if (collectionName === 'categories') return [`category|${keyPart(data.parentId || '')}|${keyPart(data.name)}`];
  const keys = [`${collectionName}|name|${keyPart(data.name)}`];
  const extra = collectionName === 'products' ? ['sku', 'barcode'] : collectionName === 'suppliers' ? ['gstin'] : [];
  for (const field of extra) if (normalizedName(data[field])) keys.push(`${collectionName}|${field}|${keyPart(data[field])}`);
  return keys;
}

export function pendingSummary(ticket) {
  const data = ticket.itemData || {};
  return {
    id: ticket.id, type: ticket.type, title: ticket.title || data.name || '',
    itemData: Object.fromEntries(['id', 'name', 'parentId', 'sku', 'barcode', 'categoryId', 'departmentId', 'subCategoryId', 'brand', 'brandId']
      .filter(key => data[key] !== undefined).map(key => [key, data[key]])),
    submittedBy: ticket.submittedBy || 'Staff member', submittedByUid: ticket.submittedByUid,
    submittedRoleId: ticket.submittedRoleId || '', submittedRoleName: ticket.submittedRoleName || 'Not recorded',
    submittedAt: ticket.submittedAt || '', status: ticket.status,
  };
}

export function duplicateMessage(data, ticket, field = 'name') {
  const subject = field === 'name' ? `"${data.name}"` : `${field.toUpperCase()} "${data[field]}"`;
  if (ticket?.status === 'PENDING') {
    return `${subject} is already proposed by ${ticket.submittedBy || 'another staff member'} (${ticket.submittedRoleName || 'role not recorded'}). Check Approvals instead of submitting it again.`;
  }
  return `${subject} already exists${data.status === 'ARCHIVED' ? ' in the archived catalog. Restore the existing product' : data.status === 'INACTIVE' ? ' as an inactive supplier. Activate the existing supplier' : ''}.`;
}

// Early feedback from live subscriptions, including legacy records not yet indexed.
export function duplicateIssue(collectionName, candidate, entries, tickets = [], excludeId = candidate.id) {
  if (!normalizedName(candidate?.name)) return 'Name is required.';
  const keys = identityKeys(collectionName, candidate);
  const matches = data => data.id !== excludeId && data.status !== 'REJECTED' && (
    identityKeys(collectionName, data).some(key => keys.includes(key)) ||
    collectionName === 'products' && comparableProductName(data.name) === comparableProductName(candidate.name)
  );
  const ticket = tickets.find(t => t.status === 'PENDING' &&
    (collectionName === 'products' ? t.type === 'PRODUCT' : collectionName === 'brands' ? t.type === 'BRAND' : ['CATEGORY', 'SUBCATEGORY'].includes(t.type)) && matches(t.itemData));
  if (ticket) return duplicateMessage(ticket.itemData, ticket);
  const existing = entries.find(matches);
  if (!existing) return '';
  const sharedKey = keys.find(key => identityKeys(collectionName, existing).includes(key));
  const field = sharedKey?.split('|')[1];
  return duplicateMessage(existing, null, ['gstin', 'sku', 'barcode'].includes(field) ? field : 'name');
}
