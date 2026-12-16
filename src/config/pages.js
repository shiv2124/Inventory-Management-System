import { PRICING_PATH } from './pricingNavigation.js';
// src/config/pages.js

/**
 * Single source of truth for Sidebar Navigation, URL Routing, and Route Guards.
 * - Items WITHOUT `children` navigate directly on click (no chevron arrow).
 * - Items WITH `children` toggle their dropdown in the sidebar only; clicking a child opens the page.
 * - Sub-items with `quickAction` show a hover `+` button (if user has `quickPerms`) to open the creation modal directly.
 */
export const SIDEBAR_NAV = [
  {
    id: 'home',
    path: '/',
    label: 'Home',
    icon: "home",
    anyOf: [] // Visible to all authenticated staff
  },
  {
    id: 'items_group',
    label: 'Items',
    icon: "package",
    children: [
      {
        id: 'products',
        path: '/items/products',
        label: 'Products',
        anyOf: [
          'products_view',
          'products_create',
          'products_propose',
          'products_edit',
          'products_price_edit',
          'products_archive',
          'products_delete',
          'stock_view',
          'stock_adjust',
          'pr_create'
        ],
        quickAction: 'add_product',
        quickPerms: ['products_create', 'products_propose'],
        quickTooltip: 'New Product'
      },
      {
        id: 'departments',
        path: '/items/categories',
        label: 'Categories',
        anyOf: ['categories_view', 'categories_create', 'categories_edit', 'categories_delete', 'categories_propose'],
        quickAction: 'add_department',
        quickPerms: ['categories_create', 'categories_propose'],
        quickTooltip: 'New Category'
      },
      {
        id: 'subcategories',
        path: '/items/subcategories',
        label: 'Sub-Categories',
        anyOf: ['subcategories_view', 'subcategories_create', 'subcategories_edit', 'subcategories_delete', 'subcategories_propose'],
        quickAction: 'add_subcategory',
        quickPerms: ['subcategories_create', 'subcategories_propose'],
        quickTooltip: 'New Sub-Category'
      },
      {
        id: 'brands',
        path: '/items/brands',
        label: 'Brands',
        anyOf: ['brands_view', 'brands_create', 'brands_edit', 'brands_delete', 'brands_propose'],
        quickAction: 'add_brand',
        quickPerms: ['brands_create', 'brands_propose'],
        quickTooltip: 'New Brand'
      }
    ]
  },
  {
    id: 'inventory_group',
    label: 'Inventory',
    icon: "chart",
    children: [
      {
        id: 'stock_overview',
        path: '/inventory/stock',
        label: 'Stock Overview',
        anyOf: ['stock_view', 'stock_adjust'],
        quickAction: 'stock_adjustment',
        quickPerms: ['stock_adjust'],
        quickTooltip: 'New Adjustment'
      },
      {
        id: 'stock_ledger',
        path: '/inventory/ledger',
        label: 'Stock Ledger',
        anyOf: ['stock_ledger_view']
      }
    ]
  },
  {
    id: 'purchases_group',
    label: 'Purchases',
    icon: "clipboard",
    children: [
      {
        id: 'suppliers',
        path: '/purchases/suppliers',
        label: 'Suppliers',
        anyOf: ['suppliers_manage'],
        quickAction: 'add_supplier',
        quickPerms: ['suppliers_manage'],
        quickTooltip: 'New Supplier'
      },
      {
        id: 'requisitions',
        path: '/purchases/requisitions',
        label: 'Purchase Requisitions',
        anyOf: ['pr_view', 'pr_create', 'pr_approve'],
        quickAction: 'new_pr',
        quickPerms: ['pr_create'],
        quickTooltip: 'New Requisition (PR)'
      },
      {
        id: 'purchase_orders',
        path: '/purchases/orders',
        label: 'Purchase Orders',
        anyOf: ['purchases_view', 'po_create', 'po_approve'],
        quickAction: 'new_po',
        quickPerms: ['po_create'],
        quickTooltip: 'New Purchase Order'
      },
      {
        id: 'goods_inward',
        path: '/purchases/inward',
        label: 'Goods Inward (GRN)',
        anyOf: ['grn_view', 'grn_create', 'grn_verify', 'spot_purchase']
      }
    ]
  },
  {
    id: 'sales_group',
    label: 'Sales',
    icon: "cart",
    children: [
      { id: 'register_sessions', path: '/sales/registers', label: 'Register Sessions', anyOf: ['pos_billing', 'register_manage', 'reports_view'] },
      {
        id: 'pos',
        path: '/sales/pos',
        label: 'POS Register',
        anyOf: ['pos_billing']
      },
      {
        id: 'sales_history',
        path: '/sales/history',
        label: 'Sales History',
        anyOf: ['sales_view']
      },
      { id: 'sales_reports', path: '/sales/reports', label: 'Sales Reports', anyOf: ['reports_view'] }
    ]
  },
  {
    id: 'approvals',
    path: '/approvals',
    label: 'Approvals',
    icon: "check-circle",
    anyOf: [
      'approve_catalog',
      'products_approve',
      'categories_approve',
      'subcategories_approve',
      'brands_approve',
      'approve_staff',
      'approve_roles',
      'catalog_propose',
      'products_propose',
      'categories_propose',
      'subcategories_propose',
      'brands_propose',
      'users_manage',
      'roles_manage'
    ]
  },
  {
    id: 'staff_group',
    label: 'Staff & Roles',
    icon: "users",
    children: [
      {
        id: 'staff_users',
        path: '/staff/users',
        label: 'Staff Directory',
        anyOf: ['users_manage'],
        quickAction: 'add_user',
        quickPerms: ['users_manage'],
        quickTooltip: 'New Staff User'
      },
      {
        id: 'staff_roles',
        path: '/staff/roles',
        label: 'Roles & Permissions',
        anyOf: ['roles_manage'],
        quickAction: 'add_role',
        quickPerms: ['roles_manage'],
        quickTooltip: 'New Role'
      }
    ]
  },
  { id: 'settings', path: '/settings', label: 'Settings', icon: "settings", anyOf: ['margin_manage'] }
];

// Flat list of all routable leaf pages for route lookup and guards
export const ALL_PAGES = [...SIDEBAR_NAV.flatMap(item =>
  item.children ? item.children : [item]
), {id:'price_management',path:PRICING_PATH,label:'Manage Pricing',anyOf:['pricing_view','pricing_approve','margin_view','margin_manage','margin_exceptions']}];

export function isItemVisible(item, can) {
  if (!item.anyOf || item.anyOf.length === 0) return true;
  return item.anyOf.some(perm => can(perm));
}
