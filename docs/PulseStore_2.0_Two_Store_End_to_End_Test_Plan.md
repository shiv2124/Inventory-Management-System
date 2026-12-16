# PulseStore 2.0 — click-by-click two-store test runbook

Start here. This version is written for the actual 2.0 screens and the state you reported: one Store Admin session open for each store, and an **Ops Lead** role already created in each store. Complete one numbered stage, check its result, then continue. Do not add the later “quick data” until the planned feature tests pass.

The names, emails, and role names below come from the read-only 10 Dec legacy backup where available. The backup contains profile data, not passwords or Firebase Authentication accounts. The temporary passwords below are newly suggested test credentials, not recovered passwords. Use them only in the isolated 2.0 experiment and change them before any real deployment. If you do not control an email or Firebase says it is already registered, stop on that account and choose another unused email you control; do not create a duplicate profile by hand.

## Current project and browser setup

- Firebase project: `inventory-management-sys-cf615`.
- Dmart store: `store_148cc594-59e6-4f45-a748-948a96b23079`.
- Reliance SMART Bazaar store: `store_86f67435-9310-43cd-8a2b-58c74d1beb9a`.
- Dmart Store Admin: `shiv1spatel2124@gmail.com`.
- Reliance Store Admin: `shiv2spatel2124@gmail.com`.
- Super Admin `shivsp2004@gmail.com` is not a store staff account. Do not use it for the store workflows below.

Keep the two Store Admin sessions open as they are. For staff login tests, use a separate Chrome profile or an Incognito window for each account. A second tab in the same Chrome profile shares Firebase's login session; signing in as a different user there may replace the first user's session. Label the windows `DM Admin`, `RS Admin`, `DM Staff`, and `RS Staff` so you can tell them apart.

## Stage 1 — update the two existing Ops Lead roles

Do this once in each Admin window. The role needs enough access to submit role and staff proposals and create a safe requisition role. It does not receive approval powers.

1. In the Dmart Admin window, open the left navigation **Staff & Roles**, then open **Roles & Permissions**.
2. Find **Ops Lead** in the role list and open its row/details. Choose **Edit Role** (or the edit icon).
3. In the role form, leave **Role Name** as `Ops Lead`. In the permission section, set these exact boxes:
   - **1. Catalog & Items Matrix** → **Products (Items)** row: check **View** only.
   - **2. Stock & Inventory** → check **View Stock & Low-Stock Alerts** and **View Stock Movement Ledger**.
   - **3. Procurement & Receiving Matrix** → **Purchase Requisitions (PR)** row: check **View** and **Create / Submit**. Leave **Approve / Verify** unchecked.
   - **3. Procurement & Receiving Matrix** → **Purchase Orders (PO)** row: check **View** only. Leave **Create / Submit** and **Approve / Verify** unchecked.
   - **5. Administration & Governance Matrix** → **Staff Accounts** row: check **View / Manage**; leave **Approve** unchecked.
   - **5. Administration & Governance Matrix** → **Roles & Permissions** row: check **View / Manage**; leave **Approve** unchecked.
   - Leave every other box and toggle off.
4. At the bottom click **Save Changes to Ops Lead**. Wait for the success message and confirm the permission summary on the role row/details.
5. Repeat steps 1–4 in the Reliance Admin window.

If an item is already checked, leave it checked. Do not click **Select / Deselect All**. If the Admin cannot save because a permission is restricted, stop and send the exact error; do not work around it in Firebase Console.

## Stage 2 — create the test roles in each store

In each Admin window, use **Staff & Roles → Roles & Permissions → + Add Role**. For every role below, enter the stated **Role Name** and **Role Description**, check only the boxes stated below, then click **Save & Create Role**. These are direct Admin creations. Create them in Dmart first, then repeat the same roles in Reliance.

### Role A: Catalog Proposer

- **Role Description:** `Proposes products, categories, sub-categories and brands for Store Admin review.`
- Under **1. Catalog & Items Matrix**, for each row **Products (Items)**, **Categories**, **Sub-Categories**, and **Brands**, check **View** and **Propose**. Leave **Create**, **Edit**, **Delete**, and **Approve** unchecked in all four rows.
- Leave all other sections unchecked.

### Role B: Catalog Checker

- **Role Description:** `Reviews and accepts or rejects catalog proposals; cannot submit its own catalog changes.`
- Under **1. Catalog & Items Matrix**, for each of the four rows (**Products (Items)**, **Categories**, **Sub-Categories**, **Brands**), check **View** and **Approve** only. Leave **Propose**, **Create**, **Edit**, and **Delete** unchecked.
- Leave all other sections unchecked.

### Role C: Inventory Manager

- **Role Description:** `Checks stock, raises purchase requisitions and reviews the stock movement ledger.`
- Under **1. Catalog & Items Matrix → Products (Items)** check **View** only.
- Under **2. Stock & Inventory**, check **View Stock & Low-Stock Alerts** and **View Stock Movement Ledger**. Leave **Adjust Stock (Wastage / Damage)** off.
- Under **3. Procurement & Receiving Matrix → Purchase Requisitions (PR)** check **View** and **Create / Submit**. Leave **Approve / Verify** off.
- Leave all other boxes off.

### Role D: Purchase Manager

- **Role Description:** `Reviews and approves purchase requisitions and purchase orders.`
- Under **3. Procurement & Receiving Matrix → Purchase Requisitions (PR)** check **View** and **Approve / Verify**. Leave **Create / Submit** off.
- Under **3. Procurement & Receiving Matrix → Purchase Orders (PO)** check **View** and **Approve / Verify**. Leave **Create / Submit** off.
- Do not grant **Goods Inward (GRN)** permissions. Leave all other boxes off.

### Role E: Purchase Executive

- **Role Description:** `Creates supplier purchase orders from approved requisitions and direct-order requests.`
- Under **1. Catalog & Items Matrix → Products (Items)** check **View**.
- Under the small option cards in **1. Catalog & Items Matrix**, check **View purchase cost**.
- Under **3. Procurement & Receiving Matrix → Purchase Requisitions (PR)** check **View** only.
- Under **3. Procurement & Receiving Matrix → Purchase Orders (PO)** check **View** and **Create / Submit**. Leave **Approve / Verify** off.
- Leave **Goods Inward (GRN)** and all other boxes off.

### Role F: Receiving Officer

- **Role Description:** `Records accepted and damaged quantities, receipt details, MRP and expiry batches against an approved PO.`
- Under **1. Catalog & Items Matrix → Products (Items)** check **View**.
- Under **2. Stock & Inventory**, check **View Stock & Low-Stock Alerts** and **View Stock Movement Ledger**.
- Under **3. Procurement & Receiving Matrix → Purchase Orders (PO)** check **View** only.
- Under **3. Procurement & Receiving Matrix → Goods Inward (GRN)** check **View** and **Create / Submit**. Leave **Approve / Verify** off.
- In the small option cards in **1. Catalog & Items Matrix**, check **Record packaging MRP**. If the form automatically checks **View printed stock MRP**, leave that prerequisite checked.
- Leave PO creation/approval and PR approval off.

### Role G: POS Cashier

- **Role Description:** `Processes ordinary checkout sales and views completed bills; no overrides or refunds.`
- Under **1. Catalog & Items Matrix → Products (Items)** check **View**.
- Under the small option cards in **1. Catalog & Items Matrix**, check **View active selling prices** and **View printed stock MRP**.
- Under **4. Sales & POS**, check **Access POS Billing Screen** and **View Sales Bills & History**.
- Also check **Manage Register Cash Movements** so the cashier can open/operate a register for the POS test.
- Do not check **Apply Manual Discounts / Coupons**, **Override Item Price at POS**, **Void Items / Cancel Active Bills**, or **Process Customer Returns & Refunds**.
- Leave all other boxes off. If the form automatically checks an indicated prerequisite, leave it checked.

### Role H: Supplier Coordinator

- **Role Description:** `Creates and updates the store's supplier directory and supplied-product links.`
- Under **3. Procurement & Receiving Matrix**, check the small option **Manage Suppliers Directory**.
- Under **1. Catalog & Items Matrix → Products (Items)** check **View**.
- Leave PO, PR, GRN, and approval boxes off.

### Save and verify roles

After each role is saved, confirm its exact name appears in that store's **Roles & Permissions** list. Do not create a second copy if it already appears. Repeat the full role list in the other store; roles are store-specific.

## Stage 3 — create staff accounts with the legacy names and emails

Use **Staff & Roles → Staff Directory → + Add User**. The form fields are **Staff Full Name**, **Staff Email Address**, **Assign Role**, and **Temporary Initial Password**. Select the named role from **Assign Role**, enter the password, and click **Create Staff Account**. Create the Dmart list only in the Dmart Admin window and the Reliance list only in the Reliance Admin window.

These addresses are copied from the old backup. Firebase Auth in the new project is separate; each address must still be created in this project. The app's staff form creates the Auth login and store profile together—do not separately add a `users` document in Firestore.

### Dmart staff to create directly as Dmart Store Admin

| Staff Full Name | Staff Email Address | Assign Role | Temporary Initial Password |
|---|---|---|---|
| Tirth | `tirth123@gmail.com` | Ops Lead | `Tirth@123` |
| shrey | `shrey123@gmail.com` | Catalog Proposer | `Shrey@123` |
| Divyang | `divyang123@gmail.com` | Catalog Checker | `Divyang@123` |
| Aarav Mehta | `aaravmehta123@gmail.com` | Purchase Manager | `AaravMehta@123` |
| Ramesh Patel | `rameshpatel123@gmail.com` | Purchase Executive | `RameshPatel@123` |
| Suresh Patel | `sureshpatel123@gmail.com` | Receiving Officer | `SureshPatel@123` |
| Sahil | `sahil123@gmail.com` | POS Cashier | `Sahil@123` |
| Om Desai | `omdesai123@gmail.com` | Inventory Manager | `OmDesai@123` |
| Priya Nair | `priyanair123@gmail.com` | Supplier Coordinator | `PriyaNair@123` |

### Reliance SMART Bazaar staff to create directly as Reliance Store Admin

| Staff Full Name | Staff Email Address | Assign Role | Temporary Initial Password |
|---|---|---|---|
| Jayesh | `jayesh123@gmail.com` | Ops Lead | `Jayesh@123` |
| Meera Shah | `meerashah123@gmail.com` | Catalog Proposer | `MeeraShah@123` |
| Ritesh | `ritesh123@gmail.com` | Catalog Checker | `Ritesh@123` |
| Dev Patel | `devpatel123@gmail.com` | Purchase Manager | `DevPatel@123` |
| Sujal | `sujal123@gmail.com` | Purchase Executive | `Sujal@123` |
| Akshit | `akshit123@gmail.com` | Receiving Officer | `Akshit@123` |
| Preet | `preet123@gmail.com` | POS Cashier | `Preet@123` |
| Manav Shah | `manavshah123@gmail.com` | Inventory Manager | `ManavShah@123` |
| Isha Desai | `ishadesai123@gmail.com` | Supplier Coordinator | `IshaDesai@123` |

After each account is created, stay in the Admin session and check **Staff Directory**: confirm the name, email, assigned role, and active status appear. If a row says pending, do not try logging in yet; first review it in **Approvals** as described in Stage 4. These are intentionally simple experiment-only passwords to match your requested pattern. Do not reuse them for real accounts; reset them before any non-test use.

## Stage 4 — test role proposal, approval and rejection; test staff proposal and approval

Run this once per store using its own Admin and Ops Lead windows. A Chrome Incognito window can be used for Ops Lead, but use a separate profile/window so Admin remains signed in.

### Propose one role; accept it from another login

1. Sign in as Dmart `Tirth` (`tirth123@gmail.com`) in the Dmart staff window. In the app left navigation open **Staff & Roles → Roles & Permissions → + Add Role**.
2. Enter **Role Name:** `Stock Requisition Executive`.
3. Enter **Role Description:** `Views stock and submits purchase requisitions for low-stock products.`
4. In **1. Catalog & Items Matrix → Products (Items)** check **View** only.
5. In **2. Stock & Inventory** check **View Stock & Low-Stock Alerts** and **View Stock Movement Ledger**.
6. In **3. Procurement & Receiving Matrix → Purchase Requisitions (PR)** check **View** and **Create / Submit** only.
7. Leave every other permission box off. Click **Save & Create Role**. The message should say the proposal was sent for approval; it must not appear as an active role yet.
8. Switch to the Dmart Admin window. Open left navigation **Approvals**. Select the **Roles & Permissions** filter/tab if shown. Find `Stock Requisition Executive` submitted by Tirth and click **Approve**.
9. Return to **Staff & Roles → Roles & Permissions** and confirm the new role is active. Repeat steps 1–9 in Reliance as Jayesh, approving from Reliance Admin.

### Propose an edit to a role; accept one and reject another

1. As Dmart Tirth, open **Staff & Roles → Roles & Permissions**. Find `Stock Requisition Executive`, open its details, and click **Edit Role**.
2. Leave the permission checkboxes unchanged. Change **Role Description** to `Views stock and submits purchase requisitions; accepted edit test.` Click **Save Changes to Stock Requisition Executive**. It should create a pending role-edit request rather than changing the live role.
3. As Dmart Admin, open **Approvals → Roles & Permissions**, find the role-edit request, and click **Approve**. Reopen the role and confirm the updated description.
4. As Tirth, edit the same role again, change its description to `Rejected edit probe.`, and save the proposed change. As Dmart Admin reject that edit request and enter `Test role edit rejection` as the reason. Confirm the live description remains the accepted one.
5. Repeat steps 1–4 in Reliance as Jayesh and Reliance Admin.

### Submit a second role proposal; reject it

1. As Dmart Tirth, repeat **Staff & Roles → Roles & Permissions → + Add Role**.
2. Set **Role Name:** `Rejection Probe DM`; **Role Description:** `Temporary test role used only to verify role rejection.`
3. Check only **Products (Items) → View** in **1. Catalog & Items Matrix**. Click **Save & Create Role**.
4. In Dmart Admin **Approvals → Roles & Permissions**, open `Rejection Probe DM`, click **Reject**, enter reason `Test rejection path`, then click **Confirm Reject**.
5. Confirm it does not appear as an active role. Repeat with Reliance Jayesh and name `Rejection Probe RS`.

### Submit and accept one staff proposal (never reject it)

1. First make sure `Stock Requisition Executive` is active.
2. As Dmart Tirth, open **Staff & Roles → Staff Directory → + Add User**.
3. Enter **Staff Full Name** `Krunal`, **Staff Email Address** `krunal123@gmail.com`, choose **Stock Requisition Executive** in **Assign Role**, enter temporary password `Krunal@123`, then click **Create Staff Account**.
4. The success text should say the account was sent to the Store Owner for approval. In Dmart Admin open **Approvals → Staff Accounts**. Find Krunal and click **Approve**. Confirm the user is active in **Staff Directory**.
5. Repeat with Reliance Jayesh proposing **Hiral**, email `hiralshah123@gmail.com`, role **Stock Requisition Executive**, temporary password `HiralShah@123`; approve in Reliance Admin.
6. Do not reject a staff proposal and do not delete any staff account. We are deliberately testing acceptance only.

## Stage 5 — create categories, sub-categories, and brands directly and by proposal

Use these names in each store. The tree mirrors the backup's grocery, dairy, personal-care, and home-care structure, with the legacy `Bevarages` spelling corrected to **Beverages**. Create each in both stores independently.

### Direct creation as Store Admin

For each store:

1. In Admin, open **Items → Categories** (if the sidebar nests it, expand **Items** first). Click **+ Add Category** or **+ Add First Category**.
2. In the modal enter **Category Name** `Food & Grocery`; leave parent blank; click **+ Save Category**.
3. Repeat to create root categories: `Dairy products`, `Beverages & Drinks`, `Snacks & Packaged Foods`, `Personal Care & Hygiene`, and `Home Care`.
4. To create a child, click **+ Add Sub-Category** or **+ Add First Sub-Category**. In **Parent Category**, choose its root, enter **Sub-Category Name**, and click **+ Save Sub-Category**.
5. Create this tree:
   - `Food & Grocery` → `Rice & Grains`; `Edible Oils & Ghee`; `Salt & Seasoning`; `Instant Foods`.
   - `Dairy products` → `Milk`; `Butter & Cheese`.
   - `Beverages & Drinks` → `Tea & Coffee`.
   - `Snacks & Packaged Foods` → `Biscuits & Cookies`.
   - `Personal Care & Hygiene` → `Oral Care`; `Bath & Body`.
   - `Home Care` → `Laundry Care`; `Dishwashing`.
6. Open **Items → Brands**. Click **+ Add Brand** or **+ Add First Brand**. In **Brand Name**, enter each brand below; leave **Brand Origin / Category** at its default or choose the matching origin if the form requires it; click **+ Save Brand**.
   - Both stores: `India Gate`, `Amul`, `Tata Consumers`, `Parle`, `Colgate`, `Surf Excel`.
   - Dmart: also `Saffola`.
   - Reliance SMART Bazaar: also `Fortune`.
7. Confirm each category, child, and brand appears in its list and only in that store.

### Propose two categories/subcategories and brands; approve one and reject one

Do not repeat the baseline tree. Use this controlled pair in each store, using its Catalog Proposer and Catalog Checker. Admin remains available as fallback if an approval permission was missed.

1. Sign in as Dmart `shrey` or Reliance `Meera Shah`. Open **Items → Categories**. Click **+ Propose First Category** or **+ Propose Category**. Enter `Proposal Accepted Grocery DM` (or `Proposal Accepted Grocery RS`) and click **+ Save Category**. Confirm the UI reports it pending.
2. As the same Catalog Proposer, submit a second root category with a unique name `Proposal Rejected Grocery DM/RS`.
3. As the same proposer, open **Items → Sub-Categories**, click **+ Propose Sub-Category**, select the active parent **Food & Grocery**, enter `Proposal Accepted Subcategory DM/RS`, and click **+ Save Sub-Category**. Submit a second child named `Proposal Rejected Subcategory DM/RS`.
4. Open **Items → Brands**, click **+ Propose Brand**, enter `PulseTest Accepted DM/RS`, click **+ Propose Brand** in the modal. Submit another brand named `PulseTest Rejected DM/RS`.
5. Open **Items → Products**; in Stage 6 you will use the same Proposer for product proposals. Do not try to select a pending category/brand for a product; only approved parents are valid.
6. Sign in as Dmart `Divyang` or Reliance `Ritesh`. Open **Approvals**. Use the **Categories** tab/filter. Open each pending category and sub-category proposal. Click **Approve** for names containing `Proposal Accepted`; for names containing `Proposal Rejected`, click **Reject**, enter `Test rejection path`, then click **Confirm Reject**.
7. In **Approvals → Brands**, approve the `PulseTest Accepted` proposal and reject the `PulseTest Rejected` proposal, entering the same rejection reason.
8. Confirm accepted records appear in the relevant list; rejected records are absent from active lists. Keep the accepted test category/subcategory/brand for the accepted product proposal.
9. Repeat in Reliance with its own logins. Never approve Dmart requests while signed into Reliance or vice versa.

### Test category, sub-category and brand quick-create inside the product form

Do this after the standalone create/propose flows above, so the names are unique and the source button is clear.

1. As Dmart Admin, open **Items → Products → + Add Product**. Beside `Category *`, click **+ New**. In the child modal enter `Quick Category DM` under **Category Name**, leave parent blank, and click **+ Save Category**. Close the product form without saving a product. Confirm `Quick Category DM` appears in **Items → Categories**.
2. Repeat as Reliance Admin with `Quick Category RS`.
3. As each Admin, reopen **Items → Products → + Add Product**, choose the new Quick Category in `Category *`, then click **+ New** beside **Sub-Category**. In the child modal choose that Quick Category in **Parent Category**, enter `Quick Subcategory DM/RS` in **Sub-Category Name**, and click **+ Save Sub-Category**. Close the product form without saving a product. Confirm the new child appears under its parent in **Items → Sub-Categories**.
4. As each Admin, reopen **Items → Products → + Add Product**, click **+ New** beside **Brand**, enter `Quick Brand DM/RS` in **Brand Name**, leave **Brand Origin / Category** at its default, and click **+ Save Brand**. Close without saving the product. Confirm the brand appears in **Items → Brands**.
5. Repeat this inline proposal path using the Catalog Proposer login in each store: open **Items → Products → + Propose Product**, use the inline **+ New** next to `Category *` to submit `Inline Proposed Category DM/RS`, then close the product form without submitting a product. Have Catalog Checker approve it in **Approvals → Categories**. Reopen the product form, select that now-active parent, use **+ New** beside **Sub-Category** to propose `Inline Proposed Subcategory DM/RS`, close without submitting a product, then approve it. Reopen the product form, use **+ New** beside **Brand** to propose `Inline Proposed Brand DM/RS`, close without submitting a product, then approve it in **Approvals → Brands**. Confirm all three accepted records appear in the same store's standalone lists.

## Stage 6 — products: propose/accept, propose/reject, direct create twice, edit, archive/restore

Use the backup products and values below. The six common product records are intentionally created independently in both stores. Do not add opening stock in the product form; stock comes later through GRN.

### Product values

Enter these values for both stores:

| Product Name | Category | Sub-Category | Brand | SKU Code | Unit | Sell price reference |
|---|---|---|---|---|---|---:|
| India Gate Basmati Rice 1kg | Food & Grocery | Rice & Grains | India Gate | `RICE-BASMATI-1KG` | kg | ₹65 |
| Amul Taaza Milk 500ml | Dairy products | Milk | Amul | `MILK-TAZA-500ML` | piece | ₹30 |
| Tata Tea Gold 100g | Beverages & Drinks | Tea & Coffee | Tata Consumers | `TEA-GOLD-100G` | piece | ₹60 |
| Parle-G Biscuits 100g | Snacks & Packaged Foods | Biscuits & Cookies | Parle | `BISCUIT-PARLEG-100G` | piece | ₹15 |
| Colgate Strong Teeth Toothpaste 100g | Personal Care & Hygiene | Oral Care | Colgate | `COLGATE-STRONG-TEETH-TOOTHPASTE-100G` | piece | ₹60 |
| Surf Excel Liquid 500ml | Home Care | Laundry Care | Surf Excel | `LAUNDRY-SURF-500ML` | piece | ₹90 |

Add one unique product per store:

- Dmart: `Saffola Gold Oil 1L`; category `Food & Grocery`; sub-category `Edible Oils & Ghee`; brand `Saffola`; SKU `SAFFOLA-GOLD-OIL-1L`; unit `L`; sell price reference ₹175.
- Reliance: `Fortune Sunlite Oil 1L`; category `Food & Grocery`; sub-category `Edible Oils & Ghee`; brand `Fortune`; SKU `OIL-SUNFLOWER-1L`; unit `L`; sell price reference ₹110.

The prices are legacy backup retail-price references only. Use the app's price screen later to enter/approve them; the product form does not set the final selling price. Leave **Barcode** blank. Set **Low Stock Alert Level** to `5` for each product. Leave default **GST Tax Slab** and **Stock Rotation Method** unless a value is required. Choose **No, Non-Returnable** for packaged goods. Do not enter stock.

### Product proposal acceptance and rejection

1. Sign in as Dmart `shrey` or Reliance `Meera Shah`. Open **Items → Products** and click **+ Propose Product**.
2. In **Product Name**, enter `Test Accepted Item DM` (or `Test Accepted Item RS`). In `Category *`, choose the already-approved test category `Proposal Accepted Grocery DM/RS`. In **Sub-Category**, choose its approved `Proposal Accepted Subcategory DM/RS`. In **Brand**, choose approved `PulseTest Accepted DM/RS`.
3. In **SKU Code**, enter `TEST-ACCEPTED-DM-001` / `TEST-ACCEPTED-RS-001`. Leave **Barcode** blank. Set **Unit of Measure** to `piece`, **Low Stock Alert Level** to `5`, and **Is this item returnable by customers?** to **No, Non-Returnable**. Leave other optional fields at defaults. Click **Propose Product**.
4. Repeat with a second product named `Test Rejected Item DM/RS`, same approved test parents, SKU `TEST-REJECTED-DM-001` / `TEST-REJECTED-RS-001`. Click **Propose Product**.
5. Sign in as Dmart `Divyang` or Reliance `Ritesh`. Open **Approvals → Products**. Open `Test Accepted Item`; click **Approve**. Open `Test Rejected Item`; click **Reject**, enter `Test rejection path`, and click **Confirm Reject**.
6. Confirm the accepted product appears in **Items → Products**, and rejected product does not appear as active.

### Direct product creation twice

1. Sign in as Dmart Admin and open **Items → Products → + Add Product**. Fill all fields from the Dmart Saffola row above (plus optional defaults described above). Click **Create & Save Product**. Confirm it appears in Dmart Products.
2. Create a second direct product in Dmart: `Tata Salt 1kg`, category `Food & Grocery`, sub-category `Salt & Seasoning`, brand `Tata Consumers`, SKU `TATA-SALT-1KG`, unit `kg`, reorder alert `5`, non-returnable. Click **Create & Save Product**.
3. Repeat those two direct creates in Reliance, but use its Fortune product plus the same Tata Salt shared product. This tests repeated SKU in another store; make sure the Reliance record was created while in Reliance Admin.
4. The later purchasing flows also need rice, milk, tea, biscuits, toothpaste, and laundry liquid. In each store, use **Items → Products → + Add Product** as Store Admin and create the six products in the Stage 6 table: India Gate rice, Amul milk, Tata Tea Gold, Parle-G, Colgate toothpaste, and Surf Excel liquid. Use the exact Category, Sub-Category, Brand, and SKU Code shown in the table. Set **Unit of Measure** to `kg` for rice and `piece` for the other five. For every one, set **Low Stock Alert Level** to `5`, leave **Barcode** blank, choose **No, Non-Returnable**, leave other optional fields at defaults, and click **Create & Save Product**. Keep their stock at zero.
5. As Admin, open the product row/details for Tata Salt; choose **Edit**. Change only the **Low Stock Alert Level** from `5` to `6`, save with **Save Product Changes**, reopen, and confirm it reads `6`. Do this separately in each store.

### Edit proposals, archive and restore

1. As Store Admin, open **Items → Products**, find `Tata Salt 1kg`, and use that row's **Edit** action. Change only **Low Stock Alert Level** from `5` to `6`; click **Save Product Changes**. Reopen the row and verify `6`. Do this once in each store.
2. As Store Admin, open the accepted test product's row/actions and choose **Archive** (or the archive icon). Confirm it disappears from the active product list or is marked Archived.
3. In the product list, switch the status filter to **Archived**, find the record and choose **Unarchive / Restore**. Confirm it is active again.
4. Repeat archive and restore for the direct-created Saffola/Fortune item before it has any stock or sales. Do not archive products with stock or completed sales later.

## Stage 7 — suppliers

Use **Purchases → Suppliers** (expand **Purchases** in the left menu if needed). Click **+ Add Supplier**. In **Company / Distributor Name**, enter the listed name. Leave **Contact Person Name**, **Phone Number / Mobile**, **Email Address (For PO Dispatch)**, **GSTIN / Tax ID**, and **Godown / Warehouse Address** blank. Leave **Payment & Credit Terms** at its default and **Supplier Account Status** as `ACTIVE`. In **Products supplied**, search for and select the products listed for that supplier; verify the selected-product count before saving. Click **+ Add Supplier** at the bottom. If the form unexpectedly requires a contact name, enter `TEST ONLY`; do not enter a real phone, email, or tax number.

Create four per store:

- `TEST-DM-STAPLES-01` / `TEST-RS-STAPLES-01`: rice, tea, Parle-G, and Tata Salt; add Maggi only if you add that product later.
- `TEST-DM-DAIRY-02` / `TEST-RS-DAIRY-02`: Amul Taaza Milk only.
- `TEST-DM-HOME-03` / `TEST-RS-HOME-03`: Colgate and Surf Excel.
- `TEST-DM-OIL-04` / `TEST-RS-OIL-04`: Dmart Saffola or Reliance Fortune respectively.

In **Products supplied**, search each exact product and click its selection control; confirm the selected count before saving. After creating, open `TEST-DM-HOME-03` / `TEST-RS-HOME-03` with **Edit**, remove Surf Excel, click **Save Changes**, reopen the supplier, add Surf Excel back, and save. Deactivate then reactivate the supplier from its row's status control. Finally create `TEST-DELETE-SUPPLIER-DM` / `TEST-DELETE-SUPPLIER-RS`, select no products, and reserve it for Stage 10 deletion.

## Stage 8 — purchase requisition (PR) → purchase order (PO)

Use separate logins: Inventory Manager creates the PR, Purchase Manager reviews it, Purchase Executive creates the PO, and Purchase Manager approves it. A single person must not create and approve the same request. Repeat the sequence once per store with that store's own users and suppliers.

### PR create, approve, and reject checks

1. Sign in as Dmart Om Desai (`omdesai123@gmail.com`) or Reliance Manav Shah (`manavshah123@gmail.com`). Open **Purchases → Purchase Requisitions** and click the page's **Create PR** action.
2. In **Create Purchase Requisition (PR)**, set **Priority Level** to `NORMAL`; search `RICE-BASMATI-1KG` under **Add Items to Requisition** and select India Gate rice; enter requested quantity `40`; in **Requisition Notes / Justification** enter `DEMO TEST — baseline replenishment`; click **Submit PR to Purchase Manager**.
3. As Purchase Manager (Dmart Aarav Mehta; Reliance Dev Patel), open the PR row to display its detail/review modal. In the rice row's **Decision** dropdown choose **Approve**; enter approved quantity `40`; click **Save review**. Confirm PR is approved and available to the Purchase Executive.
4. Test PR rejection separately: as Inventory Manager create another PR for Parle-G quantity `5`, note `DEMO TEST — rejection path`, and submit. As Purchase Manager open it, choose **Reject** in that product row's **Decision** dropdown and click **Save review**. Confirm the PR shows rejected. Do not try to revise a rejected PR; the UI only offers **Revise & resubmit** for `CHANGES_REQUESTED` requests.

### PO from approved PR; test approval

1. As Purchase Executive (Dmart Ramesh Patel; Reliance Sujal), open **Purchases → Purchase Orders** and click **+ Create Purchase Order**.
2. In **Order source**, select the rice PR row (it appears with its PR number, requester, and approved product count). The PR's approved rice item and quantity should load into the order. Under **Select Supplier**, choose the store's `TEST-*-STAPLES-01`. In **Unit Cost (₹)** enter `55`.
3. Enter an expected delivery date at least one day in the future, set **Godown Delivery Notes** to `DEMO TEST PO from approved PR`, then click **Submit PO for Approval**.
4. As Purchase Manager, open **Purchases → Purchase Orders**, find the pending rice PO, click **Review PO**, then click **Approve PO**. Confirm PO is approved/ordered, quantity 40, supplier is from the same store, and it references the approved PR.

### Direct PO (no PR)

1. As Purchase Executive, open **Purchases → Purchase Orders → + Create Purchase Order**. In **Order source**, choose **Direct PO — no requisition**. Under **Select Supplier**, choose the store's oil supplier. Search for the store-only oil under **Add Items to Order** and select it. Enter quantity `2` and the demo unit cost (`150` for Dmart Saffola, `93` for Reliance Fortune); set expected delivery date to tomorrow and **Godown Delivery Notes** to `DEMO TEST — rejection probe`. Click **Submit PO for Approval**.
2. As Purchase Manager, open **Purchases → Purchase Orders**, find this PO, click **Review PO**, then click **Reject PO**. Confirm the rejection if a dialog appears. Verify its status is rejected and it has not changed stock.
3. As Purchase Executive create a second **Direct PO — no requisition** for the same oil, quantity `20`, same unit cost, expected delivery date tomorrow, and **Godown Delivery Notes** `DEMO TEST — approved direct replenishment`. Click **Submit PO for Approval**.
4. The **Reason for separate direct PO** box appears only if an approved PR already requests the same product. This oil has no PR, so that field should not appear. Do not look for a missing field. As Purchase Manager, open this second PO through **Review PO** and click **Approve PO**. Confirm this PO has no PR link. Do not choose **Spot Purchase**; that is a separate no-formal-PO feature.

## Stage 9 — GRN, partial delivery, damaged stock, expiry, price, and POS

### Receive the rice PO

1. Sign in as Receiving Officer (Dmart Suresh Patel; Reliance Akshit). Open **Purchases → Goods Inward (GRN)** or open the approved rice PO and click **Receive / Create GRN**.
2. Enter invoice number `TEST-DM-RICE-001` / `TEST-RS-RICE-001`, invoice date today, accepted quantity `40`, damaged quantity `0`, and required packaging MRP at least `75`. Rice has no expiry for this test; leave expiry blank if the UI allows it.
3. Save/submit the GRN. Confirm rice stock is 40 and PO is complete. Check the stock ledger shows one inward movement.

### Receive milk in two expiry batches

1. Repeat the Stage 8 PR + PO sequence with milk quantity `24`, unit cost `25`, supplier `TEST-DM-DAIRY-02` / `TEST-RS-DAIRY-02`, and PR note `DEMO TEST — milk batch receipt`.
2. Receive the first GRN as Receiving Officer: invoice `TEST-DM-MILK-001` / `TEST-RS-MILK-001`, accepted `12`, damaged `0`, MRP `35`, expiry date at least 30 days in the future. Save.
3. Confirm PO says partial and milk stock is 12.
4. Receive remaining `12` in a second GRN with invoice `TEST-DM-MILK-002` / `TEST-RS-MILK-002`, a different future expiry date, MRP `35`. Confirm PO completes, total stock is 24, and receipts/batches remain separately visible.

### Receive the Direct PO

1. Open the Dmart Saffola / Reliance Fortune approved Direct PO as the Receiving Officer; click **Receive / Create GRN**.
2. Enter unique invoice `TEST-DM-OIL-001` / `TEST-RS-OIL-001`, today's date, accepted quantity `20`, damaged `0`, correct demo MRP at least the sell price, and expiry at least 30 days ahead if required by that product.
3. Save and confirm the store-only oil has stock 20.

### Damaged receipt and replacement

1. Create a separate PR→PO for `Tata Salt 1kg`, quantity `10`, then approve it. Do not combine it with the completed rice order.
2. As Receiving Officer, receive accepted `8`, damaged `2`, invoice `TEST-DM-SALT-001` / `TEST-RS-SALT-001`; enter required MRP. Save.
3. Confirm on-hand stock increased by 8 only and PO remains partly received. Receive the remaining accepted `2` as replacement on a second invoice ending `002`.
4. Confirm final accepted stock is 10 and damaged quantity remains separately recorded.

### Enter prices and sell

1. As Store Admin, open **Items → Price Management**. Search for a product by its name/SKU and click its row to open pricing details. In **New selling price (₹)** enter the Stage 6 reference price (rice 65, milk 30, tea 60, Parle-G 15, Colgate 60, Surf Excel 90, Tata Salt 25, Dmart Saffola 175, Reliance Fortune 110).
2. Click **Save selling price**. Review the **Confirm selling price** dialog, check the new value and any stock impact, then click **Confirm & save**. Repeat for each baseline product in that store. The app sets the active selling price; the GRN entry supplies printed MRP and purchase cost. Confirm each row now displays its active selling price before POS.
3. Sign in as Cashier (Dmart Sahil; Reliance Preet). Open **Sales → POS** (or **Open POS** from Home), start/open a register if prompted, and add 2 rice units plus 1 local oil unit. Complete a demo cash sale with no customer name/contact.
4. Confirm sale is in **Sales History**, receipt shows the correct store, rice stock decreases 40→38 and oil stock decreases 20→19.
5. As Cashier, attempt a manual discount or void before completing a separate draft transaction. It should be unavailable/denied. Cancel the draft without committing a sale.
6. Optional positive override test: only if you have separately made a **Shift Supervisor** role and assigned one test user, grant it the labeled **Apply Manual Discounts / Coupons**, **Void Items / Cancel Active Bills**, and **Process Customer Returns & Refunds** boxes. Use a new test sale, apply a small discount, then void/return only that test sale. Verify history and stock updates. Do not use real customer data.

## Stage 10 — remaining edit/archive/deletion and isolation checks

### Deletion tests (no user deletion)

Use only the named disposable records below. Open each row's **More / ⋮** or **Delete** action and confirm the prompt. If the app blocks deletion because a record is referenced, cancel and leave it archived/deactivated; never remove the reference manually.

1. As Store Admin, open **Staff & Roles → Roles & Permissions → + Add Role**. Create `Delete Probe DM` (Dmart) or `Delete Probe RS` (Reliance), description `Unused role deletion test`, and check only **Products (Items) → View**. Click **Save & Create Role**. Confirm it has no users assigned. From its role row choose **Delete**, confirm, and verify it disappears.
2. In **Items → Products**, find the accepted `Test Accepted Item DM/RS` that you archived/restored in Stage 6. Confirm stock is zero and it has never been added to a PR, PO, GRN, or sale. Choose **Delete** from its row actions and confirm. If deletion is blocked, leave it archived.
3. In **Items → Brands**, delete `PulseTest Accepted DM/RS` after the test product is gone. Confirm `PulseTest Rejected` remains absent; rejected proposals are only in approval history.
4. In **Items → Sub-Categories**, delete the now-empty `Proposal Accepted Subcategory DM/RS`, then `Quick Subcategory DM/RS`, then `Inline Proposed Subcategory DM/RS` if that accepted inline test record is empty.
5. In **Items → Categories**, delete the now-empty `Proposal Accepted Grocery DM/RS`, then `Quick Category DM/RS`, then `Inline Proposed Category DM/RS` if empty. Keep all baseline categories used by products.
6. In **Purchases → Suppliers**, delete `TEST-DELETE-SUPPLIER-DM/RS`. Confirm it has no supplied products and zero linked orders. If the UI refuses because of an order reference, cancel and deactivate it.
7. Test staff deactivation without deleting the account: in **Staff & Roles → Staff Directory**, find the accepted proposal user Krunal (Dmart) / Hiral (Reliance) and click its status toggle to deactivate. Sign out from that staff login and confirm it cannot sign in. As Store Admin, toggle it active again; confirm the profile is still listed and can sign in. Do **not** delete either user or Auth account.
8. Do not delete any baseline category, brand, product, supplier, or any record with transaction history.

### Repeat the tenant boundary checks

1. As Dmart Catalog Proposer, search the Products page for the Reliance-only oil SKU `OIL-SUNFLOWER-1L`. Expected: no result. As Reliance Catalog Proposer, search for `SAFFOLA-GOLD-OIL-1L`. Expected: no result.
2. Sign in as each Admin in its own browser profile and compare shared SKU `RICE-BASMATI-1KG`: both stores have their own product record and independent stock. A Dmart sale must not change Reliance quantity.
3. As Dmart user, navigate normally to Reliance-only menus/links; expected: no access or no data. Repeat in the other direction. Do not edit Firestore rules or documents to force a result.
4. Sign in as `shivsp2004@gmail.com` only to the Platform/Super Admin page. Confirm it displays store-level account/count metadata and does not show products, suppliers, inventory, staff lists, PRs, POs, GRNs, or sales. Sign out before returning to a store.

## Feature checklist (mark only after you personally observe it)

- [ ] Direct category create in each store
- [ ] Category proposal accepted and rejected in each store
- [ ] Direct sub-category create in each store
- [ ] Sub-category proposal accepted and rejected in each store
- [ ] Direct brand create in each store
- [ ] Brand proposal accepted and rejected in each store
- [ ] Create category/sub-category/brand from the product form's inline **+ New** buttons
- [ ] Direct product create twice in each store
- [ ] Product proposal accepted and rejected in each store
- [ ] Product edit saved; edit proposal accepted and rejected
- [ ] Product archived and restored
- [ ] Direct role creation; role proposal accepted and rejected
- [ ] Staff created directly; staff proposal accepted
- [ ] Staff role assignment and denied-action checks
- [ ] Supplier create, edit, activate/deactivate, and safe deletion
- [ ] PR returned, resubmitted, and approved
- [ ] PO created from PR, returned, resubmitted, and approved
- [ ] Direct PO without a PR, approved separately
- [ ] GRN complete receipt, partial receipt, expiry batches, damaged quantity, and replacement
- [ ] Price approval and cashier sale; stock decrement confirmed
- [ ] Cross-store isolation and Super Admin metadata-only view
- [ ] No user or Firebase Auth account was deleted

When a stage is complete, stop and send me the failed step number or confirm the stage passed. I can then prepare the next quick-add batch without repeating tested setup.
