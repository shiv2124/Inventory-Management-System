// src/data/permissions.js

export const SYSTEM_PERMISSIONS = [
  // --- 1. Catalog: Products (Items) ---
  { id: 'products_view', label: 'Products: View', category: 'Products', description: 'View product catalog, barcodes, SKUs, selling price, MRP, and stock status' },
  { id: 'products_propose', label: 'Products: Propose (Approval)', category: 'Products', description: 'Propose new products for approval before going live' },
  { id: 'products_create', label: 'Products: Create (Live)', category: 'Products', description: 'Add new products directly to the live catalog without approval' },
  { id: 'products_edit', label: 'Products: Edit Details', category: 'Products', description: 'Modify product name, barcode, SKU, unit, reorder level, and rotation' },
  { id: 'products_delete', label: 'Products: Delete', category: 'Products', description: 'Permanently delete products from the database' },
  { id: 'products_approve', label: 'Products: Approve', category: 'Products', description: 'Approve or reject pending product proposals' },
  { id: 'products_view_cost', label: 'View purchase cost', category: 'Products', description: 'View supplier and receipt purchase costs; gross margin requires its separate permission' },
  { id: 'products_archive', label: 'Archive Discontinued Products', category: 'Products', description: 'Mark products as ARCHIVED without breaking past PRs, POs, GRNs, or sales history' },

  { id: 'pricing_view', label: 'View Price Management', category: 'Pricing', description: 'Open pricing worklists and receipt status; financial fields and actions require their own permissions' },
  { id: 'selling_price_view', label: 'View active selling prices', category: 'Pricing', description: 'View active selling prices; independent of catalog creation and approval' },
  // Stable permission ID retained so existing owner-assigned pricing authority stays intact.
  { id: 'pricing_approve', label: 'Manage selling prices', category: 'Pricing', description: 'Directly set active selling prices without a request/checker step; independent of catalog editing' },
  { id: 'mrp_view', label: 'View printed stock MRP', category: 'Pricing', description: 'View printed stock MRP; independent of catalog creation and approval' },
  { id: 'mrp_record', label: 'Record packaging MRP', category: 'Pricing', description: 'Record packaging MRP; independent of catalog creation and approval' },
  { id: 'margin_view', label: 'View gross margin and policy', category: 'Pricing', description: 'View gross margin and policy; independent of catalog creation and approval' },
  { id: 'margin_manage', label: 'Manage minimum-margin policies', category: 'Pricing', description: 'Manage minimum-margin policies; independent of catalog creation and approval' },
  { id: 'margin_exceptions', label: 'Approve receipt-specific margin exceptions', category: 'Pricing', description: 'Approve receipt-specific margin exceptions; independent of catalog creation and approval' },
  // --- 1b. Catalog: Categories ---
  { id: 'categories_view', label: 'Categories: View', category: 'Products', description: 'View store categories' },
  { id: 'categories_propose', label: 'Categories: Propose (Approval)', category: 'Products', description: 'Propose new store categories for approval' },
  { id: 'categories_create', label: 'Categories: Create (Live)', category: 'Products', description: 'Create new store categories directly' },
  { id: 'categories_edit', label: 'Categories: Edit', category: 'Products', description: 'Rename or update store categories' },
  { id: 'categories_delete', label: 'Categories: Delete', category: 'Products', description: 'Delete unused store categories' },
  { id: 'categories_approve', label: 'Categories: Approve', category: 'Products', description: 'Approve or reject pending category proposals' },

  // --- 1c. Catalog: Sub-Categories ---
  { id: 'subcategories_view', label: 'Sub-Categories: View', category: 'Products', description: 'View product sub-categories' },
  { id: 'subcategories_propose', label: 'Sub-Categories: Propose (Approval)', category: 'Products', description: 'Propose new sub-categories for approval' },
  { id: 'subcategories_create', label: 'Sub-Categories: Create (Live)', category: 'Products', description: 'Create new sub-categories directly' },
  { id: 'subcategories_edit', label: 'Sub-Categories: Edit', category: 'Products', description: 'Edit sub-category name or parent category' },
  { id: 'subcategories_delete', label: 'Sub-Categories: Delete', category: 'Products', description: 'Delete unused sub-categories' },
  { id: 'subcategories_approve', label: 'Sub-Categories: Approve', category: 'Products', description: 'Approve or reject pending sub-category proposals' },

  // --- 1d. Catalog: Brands ---
  { id: 'brands_view', label: 'Brands: View', category: 'Products', description: 'View brand directory' },
  { id: 'brands_propose', label: 'Brands: Propose (Approval)', category: 'Products', description: 'Propose new brands for approval' },
  { id: 'brands_create', label: 'Brands: Create (Live)', category: 'Products', description: 'Create new brands directly' },
  { id: 'brands_edit', label: 'Brands: Edit', category: 'Products', description: 'Edit brand name and origin' },
  { id: 'brands_delete', label: 'Brands: Delete', category: 'Products', description: 'Delete unused brands' },
  { id: 'brands_approve', label: 'Brands: Approve', category: 'Products', description: 'Approve or reject pending brand proposals' },

  // --- 2. Stock & Inventory ---
  { id: 'stock_view', label: 'View Stock & Low-Stock Alerts', category: 'Stock', description: 'Inspect live stock balances, reorder thresholds, and upcoming pending PO quantities' },
  { id: 'stock_ledger_view', label: 'View Stock Movement Ledger', category: 'Stock', description: 'Inspect immutable inward GRN, adjustment, and sales movement audit history' },
  { id: 'stock_adjust', label: 'Adjust Stock (Wastage / Damage)', category: 'Stock', description: 'Perform stock adjustments and write off expired or damaged items' },

  // --- 3. Procurement & Receiving ---
  { id: 'pr_view', label: 'Purchase Requisitions: View', category: 'Purchases', description: 'View Purchase Requisitions created for low-stock replenishment' },
  { id: 'pr_create', label: 'Purchase Requisitions: Create', category: 'Purchases', description: 'Raise a Purchase Requisition when stock is low and no upcoming PO is pending' },
  { id: 'pr_approve', label: 'Purchase Requisitions: Approve', category: 'Purchases', description: 'Review and approve/reject PRs and assign them to Purchase Executive' },
  { id: 'purchases_view', label: 'Purchase Orders: View', category: 'Purchases', description: 'View Purchase Orders, delivery status, and export A4 PDF PO vouchers' },
  { id: 'po_create', label: 'Purchase Orders: Create', category: 'Purchases', description: 'Convert approved PRs into Purchase Orders after confirming supplier quote & delivery' },
  { id: 'po_approve', label: 'Purchase Orders: Approve', category: 'Purchases', description: 'Compare submitted PO against PR and approve or return for updates' },
  { id: 'grn_view', label: 'Goods Inward (GRN): View', category: 'Purchases', description: 'View Goods Received Notes and inward logs' },
  { id: 'grn_create', label: 'Goods Inward (GRN): Receive & Log', category: 'Purchases', description: 'Count arrived shipment against PO and record accepted and damaged quantities, batches and expiry; update stock immediately' },
  { id: 'suppliers_manage', label: 'Manage Suppliers Directory', category: 'Purchases', description: 'Add, edit, and activate/deactivate suppliers, GSTIN, and payment terms' },
  { id: 'spot_purchase', label: 'Direct / Spot Purchases (No PO)', category: 'Purchases', description: 'Record express perishable inward without a formal PR/PO cycle' },

  // --- 4. Sales & POS ---
  { id: 'pos_billing', label: 'Access POS Billing Screen', category: 'Sales', description: 'Scan barcodes, add items to cart, and print customer bills' },
  { id: 'pos_discount', label: 'Apply Manual Discounts / Coupons', category: 'Sales', description: 'Apply percentage or flat discounts at the cash register' },
  { id: 'pos_price_override', label: 'Override Item Price at POS', category: 'Sales', description: 'Override selling price of an item during checkout' },
  { id: 'pos_void', label: 'Void Items / Cancel Active Bills', category: 'Sales', description: 'Remove scanned items or void an active bill at the POS counter' },
  { id: 'sales_returns', label: 'Process Customer Returns & Refunds', category: 'Sales', description: 'Process returned items and issue customer refunds' },
  { id: 'register_manage', label: 'Manage Register Cash Movements', category: 'Sales', description: 'Record cash in/out with reasons and view register sessions across cashiers' },
  { id: 'sales_view', label: 'View Sales Bills & History', category: 'Sales', description: 'View completed customer invoices and daily POS counter summaries' },

  // --- 5. Administration & Governance ---
  { id: 'users_manage', label: 'Staff Accounts: Manage', category: 'Administration', description: 'Add new staff members and activate/deactivate/delete employee accounts' },
  { id: 'approve_staff', label: 'Staff Accounts: Approve Proposals', category: 'Administration', description: 'Approve or reject pending staff account proposals' },
  { id: 'roles_manage', label: 'Roles & Permissions: Manage', category: 'Administration', description: 'Create, modify, and delete custom employee roles and permission bundles' },
  { id: 'approve_roles', label: 'Roles & Permissions: Approve Proposals', category: 'Administration', description: 'Approve or reject pending role permission changes' },
  { id: 'reports_view', label: 'View Financial & Business Reports', category: 'Administration', description: 'Access revenue metrics, profit margins, sales analytics, and tax reports' },
  { id: 'audit_log_view', label: 'View Security & Audit Logs', category: 'Administration', description: 'Inspect sensitive activity logs (role edits, user deactivations, price changes)' },
];

// Backward-compatible expansion for legacy bundle IDs created before the per-cell matrix.
// Note: Do NOT include IDs that are themselves granular matrix IDs (e.g. purchases_view, approve_staff)
// so toggling one checkbox never silently grants another checkbox in the matrix.
export const LEGACY_PERMISSION_ALIASES = {
  catalog_propose: [
    'products_propose',
    'categories_propose',
    'subcategories_propose',
    'brands_propose',
  ],
  categories_manage: [
    'categories_view',
    'categories_create',
    'categories_edit',
    'categories_delete',
    'subcategories_view',
    'subcategories_create',
    'subcategories_edit',
    'subcategories_delete',
  ],
  brands_manage: [
    'brands_view',
    'brands_create',
    'brands_edit',
    'brands_delete',
  ],
  approve_catalog: [
    'products_approve',
    'categories_approve',
    'subcategories_approve',
    'brands_approve',
  ],
};

const VALID_GRANULAR_IDS = new Set(SYSTEM_PERMISSIONS.map((p) => p.id));

/**
 * Expands a role's permissions list (including legacy bundle IDs) into granular permission IDs.
 */
export function expandPermissions(rawPerms = []) {
  if (!Array.isArray(rawPerms)) return [];
  const expanded = new Set();
  for (const perm of rawPerms) {
    if (LEGACY_PERMISSION_ALIASES[perm]) {
      for (const mapped of LEGACY_PERMISSION_ALIASES[perm]) {
        expanded.add(mapped);
      }
    }
    if (VALID_GRANULAR_IDS.has(perm)) {
      expanded.add(perm);
    }
  }
  return Array.from(expanded);
}

// Critical permissions that ONLY the Super Admin can grant or approve
export const CRITICAL_PERMISSIONS = ['pricing_approve', 'margin_manage', 'margin_exceptions',
  'reports_view',
  'pr_approve',
  'po_approve',
  'spot_purchase',
  'products_approve',
  'categories_approve',
  'subcategories_approve',
  'brands_approve',
  'approve_staff',
  'approve_roles',
  'products_delete',
  'categories_delete',
  'subcategories_delete',
  'brands_delete',
  'roles_manage',
  'users_manage',
  'audit_log_view',
  'pos_price_override',
  'pos_void',
  'register_manage',
];

export function hasCriticalPermissions(rawPerms = []) {
  const expanded = expandPermissions(rawPerms);
  return expanded.some((p) => CRITICAL_PERMISSIONS.includes(p));
}

// Auto-tick same-resource View prerequisites when action or approve permissions are granted
export const PERMISSION_DEPENDENCIES = {
  // Products
  products_propose: ['products_view'],
  products_create: ['products_view'],
  products_edit: ['products_view'],
  products_delete: ['products_view'],
  products_approve: ['products_view'],
  products_view_cost: ['products_view'],
  products_price_edit: ['products_view'],
  pricing_view: ['products_view'],
  pricing_approve: ['products_view', 'selling_price_view', 'mrp_view', 'products_view_cost', 'margin_view'],
  margin_manage: ['products_view', 'categories_view', 'subcategories_view'],
  margin_exceptions: ['margin_view', 'products_view_cost', 'selling_price_view', 'mrp_view'],
  margin_view: ['products_view_cost', 'selling_price_view'],
  mrp_record: ['mrp_view'],
  products_archive: ['products_view'],

  // Categories
  categories_propose: ['categories_view'],
  categories_create: ['categories_view'],
  categories_edit: ['categories_view'],
  categories_delete: ['categories_view'],
  categories_approve: ['categories_view'],

  // Sub-Categories
  subcategories_propose: ['subcategories_view'],
  subcategories_create: ['subcategories_view'],
  subcategories_edit: ['subcategories_view'],
  subcategories_delete: ['subcategories_view'],
  subcategories_approve: ['subcategories_view'],

  // Brands
  brands_propose: ['brands_view'],
  brands_create: ['brands_view'],
  brands_edit: ['brands_view'],
  brands_delete: ['brands_view'],
  brands_approve: ['brands_view'],

  // Procurement & Receiving
  pr_create: ['pr_view'],
  pr_approve: ['pr_view'],
  po_create: ['purchases_view', 'products_view_cost'],
  po_approve: ['purchases_view', 'products_view_cost'],
  grn_create: ['grn_view', 'mrp_record'],
  pos_billing: ['selling_price_view', 'mrp_view', 'products_view'],
  spot_purchase: ['grn_view'],

  // Sales
  sales_view: ['selling_price_view'],
  reports_view: ['selling_price_view'],
  register_manage: ['pos_billing'],
  pos_discount: ['pos_billing'],
  pos_price_override: ['pos_billing'],
  pos_void: ['pos_billing'],
  sales_returns: ['pos_billing', 'sales_view'],
};

/**
 * Resolve transitive prerequisite permission IDs for a permission.
 */
export function getPrerequisitePermissions(permId, visited = new Set()) {
  const deps = PERMISSION_DEPENDENCIES[permId] || [];
  deps.forEach((dep) => {
    if (!visited.has(dep)) {
      visited.add(dep);
      getPrerequisitePermissions(dep, visited);
    }
  });
  return Array.from(visited);
}

/**
 * Single shared approval-authority predicate (prevents self-approval and enforces rule-matched guards).
 */
export function canUserApproveTicket(ticket, currentUser, canFn) {
  if (!ticket || !currentUser || typeof canFn !== 'function') return false;
  if (ticket.summaryOnly) return false;
  if (currentUser.roleId === 'role_admin') return true;

  const currentUid = currentUser.uid || currentUser.id;
  if (ticket.submittedByUid && currentUid && ticket.submittedByUid === currentUid) {
    return false;
  }

  if (ticket.type === 'USER') return canFn('approve_staff');
  if (ticket.type === 'ROLE' || ticket.type === 'ROLE_EDIT') {
    if (!canFn('approve_roles')) return false;
    return !hasCriticalPermissions(ticket.itemData?.permissions || []);
  }
  if (ticket.type === 'CATEGORY') {
    return ticket.itemData?.parentId
      ? canFn('subcategories_approve')
      : canFn('categories_approve');
  }
  if (ticket.type === 'SUBCATEGORY') return canFn('subcategories_approve');
  if (ticket.type === 'BRAND') return canFn('brands_approve');
  if (ticket.type === 'PRODUCT') return canFn('products_approve');
  return false;
}
