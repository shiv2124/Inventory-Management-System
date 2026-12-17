import {saveUniqueRole,saveStaffProfile,createStaffProfile,deleteStaffProfile,roleIdentityKeys} from '../services/roleIntegrity';
import {validateEmail,validatePassword} from '../utils/validation';
import {entityIssue} from '../../functions/fieldPolicy';
// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, secondaryAuth } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  GoogleAuthProvider,
  linkWithCredential,
  signInWithPopup,
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  sendEmailVerification,
  createUserWithEmailAndPassword,
  deleteUser as deleteAuthUser
} from 'firebase/auth';
import { 
  doc as firestoreDoc,
  getDoc, 
  collection as firestoreCollection, 
  query,
  where,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { INITIAL_ROLES } from '../data/initialData';
import { saveDocument, removeDocument } from '../services/firestoreService';
import { expandPermissions } from '../data/permissions';
import { clearTenantProfile, getActiveStoreId, setTenantProfile, tenantCollection, tenantDoc } from '../services/tenantFirestore';

const AuthContext = createContext();
const googleProvider = new GoogleAuthProvider();
let pendingGoogleLink = null;

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [users, setUsers] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // ==========================================
  // 1. LISTEN TO FIREBASE AUTH STATE + LIVE PROFILE (Fixes stale session)
  // ==========================================
  useEffect(() => {
    let unsubscribeProfile = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (!firebaseUser) {
        clearTenantProfile();
        setCurrentUser(null);
        setRoles(INITIAL_ROLES);
        setUsers([]);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      const userDocRef = tenantDoc(db, 'users', firebaseUser.uid);
      unsubscribeProfile = onSnapshot(
        userDocRef,
        async (userSnap) => {
          if (!userSnap.exists()) {
            console.warn('User has auth credentials but no profile in Firestore. Signing out.');
            setAuthError('Account profile not found or has been deleted. Please contact the Store Owner.');
            await signOut(auth);
            setCurrentUser(null);
            clearTenantProfile();
            setRoles(INITIAL_ROLES);
            setUsers([]);
            setAuthLoading(false);
            return;
          }

          const profileData = userSnap.data();
          setTenantProfile(profileData);

          if (profileData.emailVerificationRequired === true && !firebaseUser.emailVerified) {
            setAuthError('Verify this email address using the link we sent before signing in.');
            await signOut(auth);
            setCurrentUser(null);
            clearTenantProfile();
            setRoles(INITIAL_ROLES);
            setUsers([]);
            setAuthLoading(false);
            return;
          }

          // Check if the account is deactivated (Super Admin is always active)
          const isUserActive =
            profileData.accountType === 'SUPER_ADMIN' || profileData.roleId === 'role_admin' ||
            (profileData.isActive !== false &&
              (profileData.isActive === true ||
                profileData['isActive '] === true ||
                profileData.status === 'ACTIVE'));

          if (!isUserActive) {
            console.warn('Account is deactivated. Signing out.');
            setAuthError('This account has been deactivated. Please contact the Store Owner.');
            await signOut(auth);
            setCurrentUser(null);
            setRoles(INITIAL_ROLES);
            setUsers([]);
            setAuthLoading(false);
            return;
          }

          setAuthError('');
          if (profileData.accountType !== 'SUPER_ADMIN' && !getActiveStoreId()) {
            setAuthError('Store membership is missing. Please contact the Super Admin.');
            clearTenantProfile();
            await signOut(auth);
            setCurrentUser(null);
            setAuthLoading(false);
            return;
          }
          if (profileData.accountType !== 'SUPER_ADMIN') {
            const storeSnap = await getDoc(tenantDoc(db, 'stores', profileData.storeId));
            if (!storeSnap.exists() || storeSnap.data()?.status !== 'ACTIVE') {
              setAuthError('This store is not active. Please contact the Super Admin.');
              clearTenantProfile();
              await signOut(auth);
              setCurrentUser(null);
              setAuthLoading(false);
              return;
            }
          }

          setCurrentUser({
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            ...profileData
          });
          if (profileData.roleId === 'role_admin') {
            setAuthLoading(false);
          }
        },
        (err) => {
          clearTenantProfile();
          console.error('Error listening to user profile:', err);
          setAuthError('Unable to verify your account profile. Please try again.');
          setCurrentUser(null);
          setRoles(INITIAL_ROLES);
          setUsers([]);
          setAuthLoading(false);
        }
      );
    });

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  // ==========================================
  // 2. LISTEN TO ROLES & USERS (Wait for own role before rendering routes)
  // ==========================================
  useEffect(() => {
    if (!currentUser) {
      setUsers([]);
      return;
    }

    if (currentUser.accountType === 'SUPER_ADMIN') {
      setRoles([]);
      setUsers([]);
      setAuthLoading(false);
      return;
    }
    const isOwner = currentUser.roleId === 'role_admin';
    let unsubRolesList = null;
    let unsubUsers = null;

    // Always listen to the user's OWN role document first so permissions stay live
    const ownRoleRef = tenantDoc(db, 'roles', currentUser.roleId || 'none');
    const unsubOwnRole = onSnapshot(
      ownRoleRef,
      (snap) => {
        if (!snap.exists()) {
          setRoles(INITIAL_ROLES);
          setAuthLoading(false);
          return;
        }
        const ownRole = { id: snap.id, ...snap.data() };
        const ownPerms = expandPermissions(ownRole.permissions || []);
        const canReadAllRoles =
          isOwner || ['roles_manage', 'users_manage', 'approve_roles', 'approve_staff'].some((p) => ownPerms.includes(p));
        const canReadAllUsers =
          isOwner || ['users_manage', 'approve_staff'].some((p) => ownPerms.includes(p));

        if (!canReadAllRoles) {
          setRoles([ownRole]);
          if (unsubRolesList) {
            unsubRolesList();
            unsubRolesList = null;
          }
        } else {
          setRoles((prev) => {
            const exists = prev.some((r) => r.id === ownRole.id);
            return exists
              ? prev.map((r) => (r.id === ownRole.id ? ownRole : r))
              : [...prev, ownRole];
          });
          if (!unsubRolesList) {
            unsubRolesList = onSnapshot(
              tenantCollection(db, 'roles'),
              (snapshot) => {
                setRoles(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
              },
              (error) => {
                console.warn('Roles listener error:', error.message);
              }
            );
          }
        }

        if (!canReadAllUsers) {
          setUsers([]);
          if (unsubUsers) {
            unsubUsers();
            unsubUsers = null;
          }
        } else if (!unsubUsers) {
          unsubUsers = onSnapshot(
            query(firestoreCollection(db, 'users'), where('storeId', '==', currentUser.storeId)),
            (snapshot) => {
              setUsers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
            },
            (error) => {
              console.warn('Users listener blocked by security rules:', error.message);
            }
          );
        }

        setAuthLoading(false);
      },
      (error) => {
        console.warn('Own role listener error:', error.message);
        setAuthLoading(false);
      }
    );

    return () => {
      unsubOwnRole();
      if (unsubRolesList) unsubRolesList();
      if (unsubUsers) unsubUsers();
    };
  }, [currentUser?.uid, currentUser?.roleId, currentUser?.storeId, currentUser?.accountType]);

  // ==========================================
  // 3. SECURE AUTH ACTIONS
  // ==========================================

  // Secure Login via Firebase Auth
  async function login(email, password) {
    const emailIssue=validateEmail(email);if(!emailIssue.isValid)return {success:false,message:emailIssue.message};
    if(!password?.trim() || password.length>64)return {success:false,message:'Enter your password (maximum 64 characters).'};
    setAuthError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCredential.user.uid;

      // Verify the profile exists and is active
      const userSnap = await getDoc(tenantDoc(db, 'users', uid));
      if (!userSnap.exists()) {
        const msg = 'Account profile not found or has been deleted. Please contact the Store Owner.';
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }
      const data = userSnap.data();
      if (data.emailVerificationRequired === true && !userCredential.user.emailVerified) {
        const msg = 'Email verification is required. Open the verification link sent to this address, then sign in again.';
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }
      // Super Admin is always active; for staff, deactivated isActive === false always blocks login
      const isUserActive =
        data.accountType === 'SUPER_ADMIN' || data.roleId === 'role_admin' ||
        (data.isActive !== false &&
          (data.isActive === true ||
            data['isActive '] === true ||
            data.status === 'ACTIVE'));

      if (!isUserActive) {
        const msg = 'This account has been deactivated. Please contact the Store Owner.';
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }

      setTenantProfile(data);
      if (data.accountType !== 'SUPER_ADMIN' && !getActiveStoreId()) {
        const msg = 'Store membership is missing. Please contact the Super Admin.';
        setAuthError(msg);
        clearTenantProfile();
        await signOut(auth);
        return { success: false, message: msg };
      }
      if (data.accountType !== 'SUPER_ADMIN') {
        const storeSnap = await getDoc(tenantDoc(db, 'stores', data.storeId));
        if (!storeSnap.exists() || storeSnap.data()?.status !== 'ACTIVE') {
          const msg = 'This store is not active. Please contact the Super Admin.';
          setAuthError(msg);
          clearTenantProfile();
          await signOut(auth);
          return { success: false, message: msg };
        }
      }

      // Firebase may require an existing password account to authenticate first, then link Google.
      if (pendingGoogleLink) {
        const pending = pendingGoogleLink;
        pendingGoogleLink = null;
        if (pending.email === userCredential.user.email?.trim().toLowerCase()) {
          try {
            await linkWithCredential(userCredential.user, pending.credential);
          } catch (linkError) {
            const msg = linkError.code === 'auth/credential-already-in-use'
              ? 'That Google account is already linked to another PulseStore account.'
              : 'Password sign-in succeeded, but Google could not be linked. Continue with your password or try Google again.';
            setAuthError(msg);
            await signOut(auth);
            return { success: false, message: msg };
          }
        } else {
          await signOut(auth);
          const msg = 'Use the same email address for password sign-in that you selected in Google.';
          setAuthError(msg);
          return { success: false, message: msg };
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Login error:', error.code);
      // Keep credential failures generic, but distinguish configuration and Firestore failures.
      const msg = error.code === 'auth/operation-not-allowed'
        ? 'Email and password sign-in is disabled for this Firebase project. Enable the Email/Password provider in Firebase Authentication.'
        : error.code === 'auth/network-request-failed'
          ? 'Could not reach Firebase Authentication. Check your internet connection and try again.'
          : error.code === 'auth/too-many-requests'
            ? 'Firebase temporarily blocked sign-in attempts. Wait a little and try again.'
            : error.code === 'auth/user-disabled'
              ? 'This Firebase Authentication account is disabled. Contact the Super Admin.'
              : error.code === 'permission-denied' || error.code === 'firestore/permission-denied'
                ? 'Password sign-in may have succeeded, but Firestore denied access to the account profile. Check that this app uses the intended 2.0 Firebase project and that its Firestore rules are deployed.'
                : error.code === 'unavailable' || error.code === 'firestore/unavailable'
                  ? 'Firebase Firestore is temporarily unavailable. Check your connection and try again.'
                  : 'Invalid email or password.';
      setAuthError(msg);
      return { success: false, message: msg };
    }
  }

  // Google sign-in uses a popup and the same pre-provisioned profile and tenant checks as password login.
  async function loginWithGoogle() {
    setAuthError('');
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const firebaseUser = credential.user;
      const userSnap = await getDoc(tenantDoc(db, 'users', firebaseUser.uid));
      if (!userSnap.exists()) {
        const msg = 'Google sign-in succeeded, but this email is not registered for PulseStore. Ask your Super Admin to add your account.';
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }

      const data = userSnap.data();
      if (data.emailVerificationRequired === true && !firebaseUser.emailVerified) {
        const msg = 'Verify this email address before signing in.';
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }
      const isUserActive = data.accountType === 'SUPER_ADMIN' || data.roleId === 'role_admin' ||
        (data.isActive !== false && (data.isActive === true || data['isActive '] === true || data.status === 'ACTIVE'));
      if (!isUserActive) {
        const msg = 'This account has been deactivated. Please contact the Store Owner.';
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }

      setTenantProfile(data);
      if (data.accountType !== 'SUPER_ADMIN' && !getActiveStoreId()) {
        const msg = 'Store membership is missing. Please contact the Super Admin.';
        clearTenantProfile();
        setAuthError(msg);
        await signOut(auth);
        return { success: false, message: msg };
      }
      if (data.accountType !== 'SUPER_ADMIN') {
        const storeSnap = await getDoc(tenantDoc(db, 'stores', data.storeId));
        if (!storeSnap.exists() || storeSnap.data()?.status !== 'ACTIVE') {
          const msg = 'This store is not active. Please contact the Super Admin.';
          clearTenantProfile();
          setAuthError(msg);
          await signOut(auth);
          return { success: false, message: msg };
        }
      }
      return { success: true };
    } catch (error) {
      console.error('Google sign-in error:', error.code);
      if (error.code === 'auth/account-exists-with-different-credential') {
        const pendingCredential = GoogleAuthProvider.credentialFromError(error);
        if (pendingCredential) {
          pendingGoogleLink = {
            credential: pendingCredential,
            email: String(error.customData?.email || '').trim().toLowerCase()
          };
        }
      }
      const msg = error.code === 'auth/popup-closed-by-user'
        ? 'Google sign-in was cancelled.'
        : error.code === 'auth/popup-blocked'
          ? 'Your browser blocked the Google sign-in window. Allow popups for this site and try again.'
          : error.code === 'auth/unauthorized-domain'
            ? 'This app domain is not authorized for Google sign-in in Firebase Authentication settings.'
            : error.code === 'auth/account-exists-with-different-credential'
              ? 'This email already has a password account. Sign in once with that email and password to link Google, then use Google next time.'
              : `Google sign-in failed (${error.code || 'unknown error'}). Please try again.`;
      setAuthError(msg);
      return { success: false, message: msg };
    }
  }

  // Secure Logout
  async function logout() {
    try {
      setAuthError('');
      await signOut(auth);
      clearTenantProfile();
      setCurrentUser(null);

      // Clean up any legacy business data from localStorage
      const legacyKeys = [
        'ims_categories', 
        'ims_brands', 
        'ims_products', 
        'ims_approvals', 
        'ims_users', 
        'ims_roles',
        'ims_current_user',
        'ims_session_expiry'
      ];
      legacyKeys.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Password Reset Email (Firebase sends an official reset email to the user)
  async function resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { 
        success: true, 
        message: 'Password reset link sent to your email. Please check your inbox.' 
      };
    } catch (error) {
      console.error('Reset password error:', error);
      return { 
        success: false, 
        message: 'Could not send reset email. Please verify the email address.' 
      };
    }
  }

  async function createStore({ storeName, adminName, adminEmail, adminPhone, businessType, notes, temporaryPassword, storeMargin }) {
    if (currentUser?.accountType !== 'SUPER_ADMIN') return { success: false, message: 'Only the Super Admin can add a store.' };
    const cleanStoreName = String(storeName || '').trim();
    const cleanAdminName = String(adminName || '').trim();
    const email = String(adminEmail || '').trim().toLowerCase();
    const phone = String(adminPhone || '').trim();
    const cleanBusinessType = String(businessType || '').trim();
    const cleanNotes = String(notes || '').trim();
    const minimumMargin = storeMargin === '' || storeMargin == null ? NaN : Number(storeMargin);
    const emailCheck = validateEmail(email);
    const passwordCheck = validatePassword(temporaryPassword);
    if (cleanStoreName.length < 2 || cleanStoreName.length > 100) return { success: false, message: 'Store name must contain 2 to 100 characters.' };
    if (cleanAdminName.length < 2 || cleanAdminName.length > 60) return { success: false, message: 'Store Admin name must contain 2 to 60 characters.' };
    if (!Number.isFinite(minimumMargin) || minimumMargin <= 0 || minimumMargin >= 100 || Math.abs(minimumMargin * 100 - Math.round(minimumMargin * 100)) > 0.00001) return { success: false, message: 'Enter a required store minimum margin greater than 0 and less than 100%, with up to two decimal places.' };
    const phoneDigits = phone.replace(/\D/g, '');
    if ((phone && (phone.length > 30 || phoneDigits.length < 7 || phoneDigits.length > 15)) || cleanBusinessType.length > 60 || cleanNotes.length > 500) return { success: false, message: 'Enter a phone number containing 7 to 15 digits, and keep business type and notes within their allowed lengths.' };
    if (!emailCheck.isValid || !passwordCheck.isValid) return { success: false, message: !emailCheck.isValid ? emailCheck.message : passwordCheck.message };

    let createdAuthUser = null;
    let committed = false;
    try {
      const credential = await createUserWithEmailAndPassword(secondaryAuth, email, temporaryPassword);
      createdAuthUser = credential.user;
      await sendEmailVerification(createdAuthUser);
      const storeId = `store_${crypto.randomUUID()}`;
      const adminRole = { ...INITIAL_ROLES[0], name: 'Store Admin', description: 'Administrator for this store only' };
      const timestamp = new Date().toISOString();
      const profile = {
        name: cleanAdminName,
        email,
        roleId: 'role_admin',
        storeId,
        isActive: true,
        status: 'ACTIVE',
        emailVerificationRequired: true,
        createdBy: currentUser.name || 'Super Admin',
        createdByUid: currentUser.uid,
        createdAt: timestamp
      };
      const batch = writeBatch(db);
      batch.set(firestoreDoc(db, 'stores', storeId), {
        name: cleanStoreName,
        status: 'ACTIVE',
        initialMinimumMargin: minimumMargin,
        createdAt: timestamp,
        createdByUid: currentUser.uid
      });
      batch.set(firestoreDoc(db, 'stores', storeId, 'margin_policies', 'store'), { minimum: minimumMargin, updatedBy: currentUser.uid, updatedAt: timestamp });
      batch.set(firestoreDoc(db, 'stores', storeId, 'margin_policy_versions', 'store'), { version: timestamp, configured: true });
      batch.set(firestoreDoc(db, 'stores', storeId, 'margin_policy_versions', '__epoch'), { version: timestamp, configured: false });
      batch.set(firestoreDoc(db, 'store_accounts', storeId), {
        contactName: cleanAdminName,
        contactEmail: email,
        contactPhone: phone,
        businessType: cleanBusinessType,
        shopProfile: { legalName: '', email, phone, address: '', gstin: '' },
        onboardingStatus: 'IN_PROGRESS',
        notes: cleanNotes,
        createdAt: timestamp,
        updatedAt: timestamp
      });
      batch.set(firestoreDoc(db, 'stores', storeId, 'roles', adminRole.id), adminRole);
      batch.set(firestoreDoc(db, 'stores', storeId, 'role_usage', adminRole.id), { count: 1, lastUserId: credential.user.uid });
      for (const key of roleIdentityKeys(adminRole)) {
        batch.set(firestoreDoc(db, 'stores', storeId, 'role_keys', key), { roleId: adminRole.id });
      }
      batch.set(firestoreDoc(db, 'users', credential.user.uid), profile);
      batch.set(firestoreDoc(db, 'store_memberships', credential.user.uid), {
        storeId,
        roleId: profile.roleId,
        isActive: true,
        status: 'ACTIVE',
        updatedAt: timestamp
      });
      await batch.commit();
      committed = true;
      try { await signOut(secondaryAuth); } catch { /* The primary session remains the signed-in Super Admin. */ }
      return { success: true, storeId, message: `${cleanStoreName} and its Store Admin account were created. A verification email was sent to ${email}; the Store Admin must verify it before signing in.` };
    } catch (error) {
      if (committed) return { success: true, message: `${cleanStoreName} was created, but secondary sign-out needs a refresh.` };
      if (createdAuthUser) {
        try { await deleteAuthUser(createdAuthUser); } catch { /* Preserve the original setup error. */ }
        try { await signOut(secondaryAuth); } catch { /* Secondary session cleanup is best-effort. */ }
      }
      const message = error.code === 'auth/email-already-in-use'
        ? 'An account with this email already exists. Use a different Store Admin email.'
        : error.message || 'Could not create the store. No store data was written.';
      return { success: false, message };
    }
  }

  // Secure Staff Account Creation (Uses secondaryAuth so Super Admin stays logged in)
  async function createUser(newUserData, creatorUser, triggerApprovalCallback) {
    const limitIssue=entityIssue('users',newUserData);if(limitIssue)return {success:false,message:limitIssue};
    const mailCheck=validateEmail(newUserData.email),passwordCheck=validatePassword(newUserData.temporaryPassword);
    if(!mailCheck.isValid||!passwordCheck.isValid)return {success:false,message:!mailCheck.isValid?mailCheck.message:passwordCheck.message};
    if(users.some(u=>u.email?.trim().toLowerCase()===newUserData.email?.trim().toLowerCase()))return {success:false,message:'This email address is already assigned to a staff account.'};
    if(!roles.some(r=>r.id===newUserData.roleId))return {success:false,message:'Choose an existing role.'};
    if (!can('users_manage')) {
      return { success: false, message: 'Permission denied: users_manage required.' };
    }
    let authUserForCleanup = null;
    let authIdentityCreated = false;
    try {
      const email = newUserData.email.trim().toLowerCase();
      const tempPassword = newUserData.temporaryPassword || 'Mart@2026';
      const isCreatorAdmin = creatorUser?.roleId === 'role_admin';

      if (!isCreatorAdmin) {
        if (newUserData.roleId === 'role_admin' || newUserData.roleId === creatorUser?.roleId) {
          return { success: false, message: 'Permission denied: cannot assign Super Admin or your own role.' };
        }
        const targetRole = roles.find(r => r.id === newUserData.roleId);
        if (!targetRole) {
          return { success: false, message: 'Selected role could not be verified.' };
        }
        const creatorRole = roles.find(r => r.id === creatorUser?.roleId);
        const creatorPerms = expandPermissions(creatorRole?.permissions || []);
        const targetPerms = expandPermissions(targetRole.permissions || []);
        if (!targetPerms.every(p => creatorPerms.includes(p))) {
          return {
            success: false,
            message: 'Permission denied: cannot assign a role containing permissions you do not hold.'
          };
        }
      }

      // Create the Auth account using secondaryAuth (Admin stays logged in!).
      // If a prior profile write failed after Auth creation, recover only an
      // unlinked Auth identity; never attach an identity that already has a profile.
      let newUid;
      try {
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, tempPassword);
        newUid = userCredential.user.uid;
        authUserForCleanup = userCredential.user;
        authIdentityCreated = true;
      } catch (error) {
        if (error.code !== 'auth/email-already-in-use') throw error;
        const existingCredential = await signInWithEmailAndPassword(secondaryAuth, email, tempPassword);
        newUid = existingCredential.user.uid;
        authUserForCleanup = existingCredential.user;
        let existingProfile;
        try {
          existingProfile = await getDoc(firestoreDoc(db, 'users', newUid));
        } catch {
          await signOut(secondaryAuth);
          return { success: false, message: 'This email is already registered and its existing profile cannot be verified for this store.' };
        }
        if (existingProfile.exists()) {
          await signOut(secondaryAuth);
          return { success: false, message: 'This email already belongs to a staff profile; use a different email.' };
        }
      }

      if (!authUserForCleanup.emailVerified) await sendEmailVerification(authUserForCleanup);

      await signOut(secondaryAuth);

      // 3. Build the Firestore business profile (NO PASSWORDS STORED!)
      const callerUid = auth.currentUser?.uid || creatorUser?.uid || creatorUser?.id || 'unknown';
      const createdProfile = {
        name: newUserData.name.trim(),
        email: email,
        roleId: newUserData.roleId,
        storeId: creatorUser?.storeId,
        isActive: isCreatorAdmin ? true : false,
        status: isCreatorAdmin ? 'ACTIVE' : 'PENDING_APPROVAL',
        emailVerificationRequired: true,
        createdBy: creatorUser?.name || 'Store Owner',
        createdByUid: callerUid,
        createdAt: new Date().toISOString()
      };

      // 4. Save the profile to Firestore /users/{newUid}
      const saveRes = await createStaffProfile(db, newUid, createdProfile);
      if (!saveRes.success) {
        if (authIdentityCreated && authUserForCleanup) {
          try { await deleteAuthUser(authUserForCleanup); } catch { /* Keep the Firestore failure as the primary error. */ }
        }
        return {
          success: false,
          message: authIdentityCreated
            ? `The sign-in identity was created, but its store profile could not be saved: ${saveRes.error?.message || 'Firestore rejected the write.'}`
            : `The existing sign-in identity is not linked because its store profile could not be safely saved: ${saveRes.error?.message || 'Firestore rejected the write.'}`
        };
      }

      // 5. If created by a Manager, send to Approvals Queue
      if (!isCreatorAdmin && triggerApprovalCallback) {
        const ticketRes = await triggerApprovalCallback({
          type: 'USER',
          title: `New Staff Account: ${createdProfile.name} (${createdProfile.email})`,
          itemData: { id: newUid, uid: newUid, ...createdProfile },
          submittedBy: creatorUser?.name || 'Store Manager',
          submittedByUid: callerUid
        });
        if (ticketRes && ticketRes.success === false) {
          await deleteStaffProfile(db, newUid);
          return {
            success: false,
            message: ticketRes.message || 'Failed to submit approval ticket. Pending staff profile was rolled back.'
          };
        }
        return { 
          success: true, 
          message: `Account proposed for "${createdProfile.name}" and sent to Store Owner for approval. A verification email was sent; the user must verify it before signing in.`
        };
      }

      return { 
        success: true, 
        message: `Staff member "${createdProfile.name}" created. A verification email was sent; the user must verify it before signing in.`
      };
    } catch (error) {
      console.error('Error creating staff account:', error);
      if (authIdentityCreated && authUserForCleanup) {
        try { await deleteAuthUser(authUserForCleanup); } catch { /* The message below describes the original failure. */ }
      }
      try { if (secondaryAuth.currentUser) await signOut(secondaryAuth); } catch { /* Secondary auth cleanup is best-effort. */ }
      if (error.code === 'auth/email-already-in-use') {
        return { success: false, message: 'An account with this email address already exists.' };
      }
      if (error.code === 'auth/weak-password') {
        return { success: false, message: 'Temporary password must be at least 6 characters.' };
      }
      return { success: false, message: error.message || 'Failed to create user account.' };
    }
  }
  // ==========================================
  // 4. ROLE & PERMISSION HELPERS
  // ==========================================

  // Universal Permission Check: Owner is ALWAYS allowed; staff checks expanded role permissions
  function can(permissionId) {
    if (!currentUser) return false;
    if (currentUser.accountType === 'SUPER_ADMIN') return false;
    // Store Owner (Super Admin) is automatically granted ALL permissions
    if (currentUser.roleId === 'role_admin') return true;

    const userRole = roles.find(r => r.id === currentUser.roleId);
    if (!userRole || !Array.isArray(userRole.permissions)) return false;

    const effective = expandPermissions(userRole.permissions);
    return effective.includes(permissionId);
  }

  const ownRole = currentUser ? roles.find(r => r.id === currentUser.roleId) : null;
  const ownPermKey = !currentUser
    ? ''
    : currentUser.roleId === 'role_admin'
    ? 'OWNER'
    : expandPermissions(ownRole?.permissions || []).sort().join(',');
  const canReadUsers =
    currentUser?.roleId === 'role_admin' || can('users_manage') || can('approve_staff');

  // Helper function: Create role (Super Admin direct or via approval batch)
  async function createRole(newRole) {
    const limitIssue=entityIssue('roles',newRole);if(limitIssue)return {success:false,message:limitIssue};
    if (!can('roles_manage') && !can('approve_roles')) {
      return { success: false, message: 'Permission denied.' };
    }
    const duplicate=roles.find(r=>r.id!==null && (r.name.toLowerCase().replace(/\s+/g,'')===newRole.name?.toLowerCase().replace(/\s+/g,'') || JSON.stringify(expandPermissions(r.permissions).sort())===JSON.stringify(expandPermissions(newRole.permissions).sort())));
    if(duplicate)return {success:false,message:`Role name or permissions already exist in "${duplicate.name}".`};
    const roleWithId = {
      ...newRole,
      id: `role_${crypto.randomUUID()}`,
      isSystem: false,
      createdAt: new Date().toISOString()
    };
    const res = await saveUniqueRole(db, roleWithId.id, roleWithId);
    if (!res.success) {
      return { success: false, message: res.error?.message || 'Firestore rejected creating role.' };
    }
    return { success: true, item: roleWithId };
  }

  // Helper function: Update role
  async function updateRole(roleId, updatedData) {
    const limitIssue=entityIssue('roles',updatedData);if(limitIssue)return {success:false,message:limitIssue};
    if (roleId === 'role_admin') {
      return { success: false, message: 'Super Admin role cannot be modified.' };
    }
    if (!can('roles_manage') && !can('approve_roles')) {
      return { success: false, message: 'Permission denied.' };
    }
    const duplicate=roles.find(r=>r.id!==roleId && (r.name.toLowerCase().replace(/\s+/g,'')===updatedData.name?.toLowerCase().replace(/\s+/g,'') || JSON.stringify(expandPermissions(r.permissions).sort())===JSON.stringify(expandPermissions(updatedData.permissions).sort())));
    if(duplicate)return {success:false,message:`Role name or permissions already exist in "${duplicate.name}".`};
    const payload = { ...updatedData, updatedAt: new Date().toISOString() };
    const res = await saveUniqueRole(db, roleId, payload);
    if (!res.success) {
      return { success: false, message: res.error?.message || 'Firestore rejected updating role.' };
    }
    return { success: true };
  }

  // Helper function: Delete role
  async function deleteRole(roleId) {
    if (!can('roles_manage')) {
      return { success: false, message: 'Permission denied: roles_manage required.' };
    }
    if (roleId === 'role_admin') {
      return { success: false, message: 'Super Admin is a system-protected role and cannot be deleted.' };
    }
    if (roleId === currentUser?.roleId) {
      return { success: false, message: 'You cannot delete the role currently assigned to your own account.' };
    }
    const target = roles.find(r => r.id === roleId);
    if (target?.isSystem) {
      return { success: false, message: `"${target.name}" is a protected system role and cannot be deleted.` };
    }
    if (canReadUsers) {
      const assignedCount = users.filter(u => u.roleId === roleId).length;
      if (assignedCount > 0) {
        return {
          success: false,
          message: `Cannot delete "${target?.name || 'this role'}" because ${assignedCount} staff member(s) are assigned to it.`
        };
      }
    }
    const res = await removeDocument('roles', roleId);
    if (!res.success) {
      return { success: false, message: res.error?.message || 'Firestore rejected deleting role.' };
    }
    return { success: true, message: `Role "${target?.name}" deleted.` };
  }

  // Helper function: Activate user
  async function activateUser(userId) {
    if (!can('approve_staff') && !can('users_manage')) {
      return { success: false, message: 'Permission denied.' };
    }
    const res = await saveDocument('users', userId, {
      isActive: true,
      status: 'ACTIVE',
      updatedAt: new Date().toISOString()
    });
    if (!res.success) {
      return { success: false, message: res.error?.message || 'Firestore rejected activating user.' };
    }
    return { success: true };
  }

  // Helper function: Toggle user status
  async function toggleUserStatus(userId) {
    if (!can('users_manage')) {
      return { success: false, message: 'Permission denied: users_manage required.' };
    }
    const target = users.find(u => u.id === userId);
    if (!target || target.roleId === 'role_admin' || target.id === currentUser?.id) {
      return { success: false, message: 'Cannot change status of this account.' };
    }
    if (target.status === 'PENDING_APPROVAL') {
      return { success: false, message: 'Pending staff proposals must be approved via Approvals.' };
    }
    const nextActive = !target.isActive;
    const res = await saveDocument('users', userId, {
      isActive: nextActive,
      status: nextActive ? 'ACTIVE' : 'DEACTIVATED',
      updatedAt: new Date().toISOString()
    });
    if (!res.success) {
      return { success: false, message: res.error?.message || 'Firestore rejected updating user status.' };
    }
    return { success: true };
  }

  // Helper function: Delete user
  async function deleteUser(userId) {
    if (!can('users_manage')) {
      return { success: false, message: 'Permission denied: users_manage required.' };
    }
    const target = users.find(u => u.id === userId);
    if (target?.roleId === 'role_admin') {
      return { success: false, message: 'The Super Admin account cannot be deleted.' };
    }
    if (target?.id === currentUser?.id) {
      return { success: false, message: 'You cannot delete your own active account.' };
    }
    const res = await deleteStaffProfile(db, userId);
    if (!res.success) {
      return { success: false, message: res.error?.message || 'Firestore rejected deleting user.' };
    }
    return { success: true, message: 'User deleted.' };
  }

  const value = {
    currentUser,
    isSuperAdmin: currentUser?.accountType === 'SUPER_ADMIN',
    roles,
    users,
    authLoading,
    authError,
    clearAuthError: () => setAuthError(''),
    ownPermKey,
    canReadUsers,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    createStore,
    createRole,
    updateRole,
    deleteRole,
    createUser,
    activateUser,
    toggleUserStatus,
    deleteUser,
    can,
    hasPermission: can,
    isAdmin: currentUser?.roleId === 'role_admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
