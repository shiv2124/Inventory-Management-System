import {getDocs,runTransaction} from 'firebase/firestore';
import {tenantDoc as doc} from './tenantFirestore.js';
import { ROLE_IDENTITY_PERMISSIONS } from '../../functions/roleIdentity.js';
import { tenantCollection } from './tenantFirestore.js';
export const roleIdentityKeys=role=>['name_'+String(role.name).toLowerCase().replace(/[ \t\r\n]+/g,'').replaceAll('%','%25').replaceAll('/','%2f')];
export async function saveUniqueRole(db,id,payload){
 try { const roleRows=await getDocs(tenantCollection(db,'roles')); await runTransaction(db,async tx=>{
  const ref=doc(db,'roles',id),old=await tx.get(ref),role={...(old.data()||{}),...payload};
  const signature=ROLE_IDENTITY_PERMISSIONS.filter(p=>(role.permissions||[]).includes(p)).join('|');
  if(roleRows.docs.some(item=>item.id!==id&&ROLE_IDENTITY_PERMISSIONS.filter(p=>(item.data().permissions||[]).includes(p)).join('|')===signature))throw new Error('A role with this permission set already exists.');
  const keys=roleIdentityKeys(role),claims=await Promise.all(keys.map(key=>tx.get(doc(db,'role_keys',key))));
  for(let i=0;i<claims.length;i++){const claim=claims[i];if(!claim.exists()||claim.data().roleId===id)continue;const target=await tx.get(doc(db,'roles',claim.data().roleId));if(target.exists()&&roleIdentityKeys(target.data()).includes(keys[i]))throw new Error('A role with this name or permission set already exists.');}
  tx.set(ref,payload,{merge:true});for(const key of keys)tx.set(doc(db,'role_keys',key),{roleId:id});
  if(!old.exists())tx.set(doc(db,'role_usage',id),{count:0});
 });
 return {success:true}; } catch(error) { return {success:false,error}; }
}
export function reserveRoleInBatch(batch,db,id,data){for(const key of roleIdentityKeys(data))batch.set(doc(db,'role_keys',key),{roleId:id});}
export async function saveStaffProfile(db,id,profile){
 try { await runTransaction(db,async tx=>{const user=doc(db,'users',id),old=await tx.get(user),before=old.data()?.roleId,after=profile?.roleId;
  const roleIds=[...new Set([before,after].filter(Boolean))],counts=await Promise.all(roleIds.map(r=>tx.get(doc(db,'role_usage',r))));
  roleIds.forEach((r,i)=>{const delta=(after===r?1:0)-(before===r?1:0);if(delta)tx.set(doc(db,'role_usage',r),{count:(counts[i].data()?.count||0)+delta,lastUserId:id});});
  const membership=doc(db,'store_memberships',id),storeId=profile?.storeId||old.data()?.storeId;
  if(profile){
   if(!storeId)throw new Error('A store membership is required before saving this user.');
   const nextProfile={...profile,storeId};
   tx.set(user,nextProfile);
   tx.set(membership,{storeId,roleId:nextProfile.roleId,isActive:nextProfile.isActive===true,status:nextProfile.status||'ACTIVE',updatedAt:nextProfile.updatedAt||new Date().toISOString()});
  } else {tx.delete(user);tx.delete(membership);}
 });return {success:true}; } catch(error) { return {success:false,error}; }
}
// A newly-created Auth identity has no /users document yet. Create its profile,
// membership, and role seat in one transaction without first reading that
// cross-user document (which Firestore correctly hides from ordinary staff).
export async function createStaffProfile(db,id,profile){
 try { await runTransaction(db,async tx=>{
  const roleId=profile?.roleId;
  if(!profile?.storeId||!roleId)throw new Error('A store and role are required for this user profile.');
  const usage=doc(db,'role_usage',roleId),usageSnap=await tx.get(usage);
  const storeId=profile.storeId;
  tx.set(doc(db,'users',id),profile);
  tx.set(doc(db,'store_memberships',id),{storeId,roleId,isActive:profile.isActive===true,status:profile.status||'ACTIVE',updatedAt:profile.updatedAt||new Date().toISOString()});
  tx.set(usage,{count:(usageSnap.data()?.count||0)+1,lastUserId:id});
 });return {success:true}; } catch(error) { return {success:false,error}; }
}
export async function deleteStaffProfile(db,id){return saveStaffProfile(db,id,null);}
