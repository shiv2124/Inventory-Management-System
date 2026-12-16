// src/data/initialData.js
import { SYSTEM_PERMISSIONS } from './permissions';

// 1. Initial Admin Role with all Granular System Permissions
export const INITIAL_ROLES = [
  {
    id: 'role_admin',
    name: 'Store Admin',
    description: 'Administrator for this store only',
    isSystem: true,
    permissions: SYSTEM_PERMISSIONS.map(p => p.id)
  }
];

// Initial Users (Empty - Accounts are managed exclusively via Firebase Authentication)
export const INITIAL_USERS = [];

/**
 * 3. CATEGORIES (Self-referencing tree)
 * Starts empty by default.
 */
export const INITIAL_CATEGORIES = [];

/**
 * 4. PRODUCTS & STOCK
 * Starts empty by default.
 */
export const INITIAL_PRODUCTS = [];

/**
 * 4b. BRANDS
 * Starts empty by default.
 */
export const INITIAL_BRANDS = [];

/**
 * 5. APPROVAL QUEUE
 * Starts empty by default.
 */
export const INITIAL_APPROVALS = [];

/**
 * 6. SUPPLIERS DIRECTORY
 * Master list of authorized FMCG distributors and farm-to-shelf vendors.
 */
export const INITIAL_SUPPLIERS = [];

/**
 * 7. PURCHASE ORDERS & GRN
 * Starts empty by default.
 */
export const INITIAL_PURCHASE_ORDERS = [];
