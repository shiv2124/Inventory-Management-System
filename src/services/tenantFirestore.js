import { collection as firestoreCollection, doc as firestoreDoc } from 'firebase/firestore';

const GLOBAL_COLLECTIONS = new Set(['users', 'stores', 'store_accounts', 'store_memberships']);
let activeStoreId = null;

export function setTenantProfile(profile) {
  activeStoreId = profile?.accountType === 'SUPER_ADMIN' ? null : validStoreId(profile?.storeId);
}

export function clearTenantProfile() {
  activeStoreId = null;
}

export function getActiveStoreId() {
  return activeStoreId;
}

function validStoreId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(value) ? value : null;
}

function storePath(segments) {
  const parts = segments.flatMap(part => String(part).split('/').filter(Boolean));
  if (!parts.length || GLOBAL_COLLECTIONS.has(parts[0])) return parts;
  if (!activeStoreId) throw new Error('This account is not linked to an active store.');
  return ['stores', activeStoreId, ...parts];
}

/** Routes application collection reads into the signed-in user's store. */
export function tenantCollection(parent, ...segments) {
  if (parent?.type === 'document') return firestoreCollection(parent, ...segments);
  return firestoreCollection(parent, ...storePath(segments));
}

/** Routes application document reads/writes into the signed-in user's store. */
export function tenantDoc(parent, ...segments) {
  if (parent?.type === 'collection') return firestoreDoc(parent, ...segments);
  return firestoreDoc(parent, ...storePath(segments));
}

