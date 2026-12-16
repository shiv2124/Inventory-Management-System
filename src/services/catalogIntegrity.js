import { getDocs, getDoc, runTransaction, writeBatch } from 'firebase/firestore';
import { tenantCollection as collection, tenantDoc as doc } from './tenantFirestore.js';
import { CATALOG_TYPES, identityKeys, identityField, pendingSummary, duplicateMessage } from '../data/duplicatePolicy.js';

const locks = 'unique_keys';
const summaries = 'catalog_requests';
const marker = db => doc(db, 'catalog_integrity', 'default');
const initialization = new WeakMap();
const setupMessage = 'Store update is not enabled in Firebase yet. Super Admin must publish the latest firestore.rules and firestore.indexes.json, then sign in once in the updated app. Your role permissions do not need to be expanded.';

export async function readCatalogSetup(db) {
  try {
    return (await getDoc(marker(db))).data();
  } catch (error) {
    if (error.code === 'permission-denied') {
      const failure = new Error(setupMessage);
      failure.code = 'catalog/setup-unavailable';
      failure.cause = error;
      throw failure;
    }
    throw error;
  }
}

// The owner indexes existing data once before the new rules permit new identities.
// No existing business record is changed or deleted, including historical duplicates.
export function initializeCatalogIntegrity(db) {
  if (initialization.has(db)) return initialization.get(db);
  const promise = (async () => {
    if ((await readCatalogSetup(db))?.version === 1) return;
    const names = ['categories', 'brands', 'products', 'suppliers', 'approvals', locks];
    const snapshots = await Promise.all(names.map(name => getDocs(collection(db, name))));
    const records = Object.fromEntries(names.map((name, index) => [name, snapshots[index].docs.map(s => ({ ...s.data(), id: s.id }))]));
    const pending = records.approvals.filter(a => CATALOG_TYPES.includes(a.type) && a.status === 'PENDING');
    const claimed = new Map(records[locks].map(data => [data.id, data]));
    const writes = [];
    const collisions = [];
    function reserve(collectionName, data, approvalId = '') {
      for (const key of identityKeys(collectionName, data)) {
        const old = claimed.get(key);
        if (old) { if (old.entityId !== data.id) collisions.push({ key, keptId: old.entityId, otherId: data.id }); continue; }
        const field = identityField(collectionName, key);
        const claim = {
          collectionName, entityId: data.id, approvalId, field,
          identityValue: data[field],
          ...(collectionName === 'categories' ? { parentId: data.parentId ?? null, parentIdentity: data.parentId ?? '' } : {}),
        };
        claimed.set(key, claim);
        writes.push([doc(db, locks, key), claim]);
      }
    }
    for (const name of names.slice(0, 4)) for (const data of records[name]) if (data.status !== 'REJECTED') {
      const ticket = pending.find(ticket => ticket.itemData?.id === data.id && (name === 'products' ? ticket.type === 'PRODUCT' : name === 'brands' ? ticket.type === 'BRAND' : name === 'categories' && ['CATEGORY', 'SUBCATEGORY'].includes(ticket.type)));
      reserve(name, data, ticket?.id || '');
    }
    for (const ticket of pending) {
      writes.push([doc(db, summaries, ticket.id), pendingSummary(ticket)]);
      if (ticket.type === 'PRODUCT') reserve('products', ticket.itemData, ticket.id);
    }
    // Rules also validate these backfill writes. Keep batches small enough for
    // their aggregate document-access and expression limits, even for summaries.
    for (let start = 0; start < writes.length; start += 4) {
      const batch = writeBatch(db);
      writes.slice(start, start + 4).forEach(([ref, data]) => batch.set(ref, data));
      await batch.commit();
    }
    const batch = writeBatch(db);
    batch.set(marker(db), { version: 1, initializedAt: new Date().toISOString(), collisions });
    await batch.commit();
  })();
  initialization.set(db, promise);
  promise.catch(() => initialization.delete(db));
  return promise;
}

// Reserve every identity and write its entity/proposal in one transaction. Retried by
// Firestore if another browser claims the same key, so only one request succeeds.
export async function commitUnique(db, collectionName, data, writes, isOwner, approvalId = '') {
  if (isOwner) await initializeCatalogIntegrity(db);
  if ((await readCatalogSetup(db))?.version !== 1) throw new Error('Store setup is not complete. After publishing the latest Firebase rules and indexes, Super Admin must sign in once and wait for setup to finish. Then try again.');
  await runTransaction(db, async tx => {
    const keys = identityKeys(collectionName, data);
    const claims = await Promise.all(keys.map(key => tx.get(doc(db, locks, key))));
    // Complete ALL reads before any transaction writes.
    for (let index = 0; index < claims.length; index++) {
      const claim = claims[index];
      if (!claim.exists() || claim.data().entityId === data.id) continue;
      const old = claim.data();
      const entity = await tx.get(doc(db, old.collectionName, old.entityId));
      const ticket = old.approvalId ? await tx.get(doc(db, summaries, old.approvalId)) : null;
      const pending = ticket?.exists() && ticket.data().status === 'PENDING' ? ticket.data() : null;
      const existing = entity.exists() ? { ...entity.data(), id: entity.id } : pending?.itemData;
      if (existing && identityKeys(old.collectionName, existing).includes(keys[index])) {
        const field = keys[index].split('|')[1];
        throw new Error(duplicateMessage(existing, pending, ['sku', 'barcode', 'gstin'].includes(field) ? field : 'name'));
      }
    }
    for (const key of keys) {
      const field = identityField(collectionName, key);
      tx.set(doc(db, locks, key), {
        collectionName, entityId: data.id, approvalId, field,
        identityValue: data[field],
        ...(collectionName === 'categories' ? { parentId: data.parentId ?? null, parentIdentity: data.parentId ?? '' } : {}),
      });
    }
    writes.forEach(({ collectionName: name, id, data: payload, merge = false }) => tx.set(doc(db, name, id), payload, { merge }));
  });
}

export function writeSummary(batch, db, ticket) {
  if (CATALOG_TYPES.includes(ticket.type)) batch.set(doc(db, summaries, ticket.id), pendingSummary(ticket));
}
