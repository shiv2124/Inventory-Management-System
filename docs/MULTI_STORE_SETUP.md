# IMS 2.0 multi-store setup

## Firebase project

- Firebase project: `inventory-management-sys-cf615`.
- The local web config is in the ignored `.env` file. Do not copy credentials from the working app.
- `.firebaserc` maps the local `ims-2` alias to this Firebase project.
- Firestore uses one default database. Keep the project on Spark and do not enable scheduled backups, Cloud Functions, or open database rules.
- `firestore.rules` and `firestore.indexes.json` have been deployed to this project. The deploy did not create any users, stores, or business records.

## Create the first Super Admin

The first platform administrator is bootstrapped once in Firebase Console. The app then uses the same login page as store staff.

1. In Firebase Console, open **Authentication → Users → Add user**. Create the Super Admin's email/password account.
2. Copy the user's **UID** from the Authentication Users list.
3. Open **Firestore Database → Data**. Create a root collection named `users`.
4. Create a document in `users` with its document ID set to that exact Auth UID. Add these fields:

   | Field | Type | Value |
   | --- | --- | --- |
   | `name` | string | Super Admin's display name |
   | `email` | string | Same email as the Auth account |
   | `roleId` | string | `role_super_admin` |
   | `accountType` | string | `SUPER_ADMIN` |
   | `isActive` | boolean | `true` |
   | `status` | string | `ACTIVE` |
   | `createdAt` | string | Current date/time in ISO format (optional) |

5. Do **not** add this account to `store_memberships` and do not give it a `storeId`.
6. Run the app from the 2.0 folder with `npm run dev`, open the displayed local address, and sign in with this account.

The Firestore Rules allow the Super Admin to read the store directory, `store_memberships` usage metadata, and `store_accounts` customer contact metadata. They do not grant access to store business subcollections or other users' profile documents.

The platform customer contact record is stored separately in the root `store_accounts/{storeId}` collection. It contains the primary contact name, email and phone, business type, onboarding state, and internal onboarding note. Only Super Admin can read it. Do not put inventory, sales, store staff profiles, passwords, or payment card details in this collection.

## Add each store

After signing in as Super Admin, use **Add a store** in the platform panel. Enter the store name and the first Store Admin's name, email, and temporary password. The app creates:

- a root `stores/{storeId}` directory record;
- a root `users/{uid}` account profile and `store_memberships/{uid}` count record;
- the store's `role_admin`, role usage, and role identity records under `stores/{storeId}/...`.

Give the temporary password to the Store Admin privately. It is used to create the Firebase Authentication account and is not written to Firestore. Store staff can then be added from that store's Staff Directory.

## Store data boundary

Store-owned collections live below `stores/{storeId}/`, for example `stores/{storeId}/products` and `stores/{storeId}/sales`. Account profiles (`users`) are kept at the root and carry a `storeId`; the separate `store_memberships` records contain only store ID, role ID, active state, and status. Each business access rule checks that the signed-in profile's store ID matches the path's store ID. Super Admin has no access to those business subcollections.

Do not import a working-project backup directly into this database. Assign the records to the correct store path first. Firebase-managed Firestore backups and restores require Blaze, so keep any existing export file locally until a Spark-compatible migration is prepared.
