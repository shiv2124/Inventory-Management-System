# PulseStore 2.0 — Test Steps

## Dmart

### Roles and staff

1. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Staff & Roles → Roles & Permissions → + Add Role**. Enter **Role Name:** `Stock Report Viewer`; **Role Description:** `Views products and stock information`. Tick **Products (Items) → View**, **View Stock & Low-Stock Alerts**, and **View Stock Movement Ledger**. Click **Save & Create Role**.
2. Log in as `tirth123@gmail.com` (**Ops Lead**). Open **Staff & Roles → Roles & Permissions → + Add Role**. Enter **Role Name:** `Cycle Count Operator`; **Role Description:** `Records store stock counts`. Tick **Products (Items) → View**, **View Stock & Low-Stock Alerts**, **View Stock Movement Ledger**, and **Adjust Stock (Wastage / Damage)**. Click **Save & Create Role**.
3. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Approvals → Roles & Permissions**. Open `Cycle Count Operator` and click **Approve**. Confirm it appears in **Roles & Permissions**.
4. Log in as `tirth123@gmail.com` (**Ops Lead**). Create another role named `Shelf Count Reviewer`; description `Reviews stock count access`. Tick **Products (Items) → View** and **View Stock Movement Ledger**. Submit it.
5. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Approvals → Roles & Permissions**, open `Shelf Count Reviewer`, click **Reject**, enter `Role access not required`, and confirm rejection.
6. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Staff & Roles → Staff Directory → + Add User**. Enter **Staff Full Name:** `Nikhil Rao`; **Staff Email Address:** `nikhilrao123@gmail.com`; **Assign Role:** `Stock Report Viewer`; **Temporary Initial Password:** `NikhilRao@123`. Click **Create Staff Account**.
7. Log in as `tirth123@gmail.com` (**Ops Lead**). Open **Staff & Roles → Staff Directory → + Add User**. Enter **Staff Full Name:** `Karan Mehta`; **Staff Email Address:** `karanmehta123@gmail.com`; **Assign Role:** `Stock Report Viewer`; **Temporary Initial Password:** `KaranMehta@123`. Click **Create Staff Account**.
8. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Approvals → Staff Accounts**, open Karan Mehta’s request, and click **Approve**. Confirm Karan appears active in **Staff Directory**.

### Categories and sub-categories

9. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Items → Categories → + Add Category**. Enter **Category Name:** `Fresh Produce`; leave parent blank; click **+ Save Category**.
10. In **Items → Sub-Categories → + Add Sub-Category**, choose **Parent Category:** `Fresh Produce`; enter **Sub-Category Name:** `Seasonal Fruit`; click **+ Save Sub-Category**.
11. Open `Fresh Produce`, edit its description to `Fresh fruit and vegetables`, and save.
12. Log in as `shrey123@gmail.com` (**Catalog Proposer**). Open **Items → Categories → + Propose Category**. Enter `Frozen Foods`; submit.
13. Log in as `divyang123@gmail.com` (**Catalog Checker**). Open **Approvals → Categories**, open `Frozen Foods`, and click **Approve**.
14. As `shrey123@gmail.com` (**Catalog Proposer**), propose category `Pet Supplies` from **Items → Categories**.
15. As `divyang123@gmail.com` (**Catalog Checker**), open **Approvals → Categories**, open `Pet Supplies`, click **Reject**, enter `Category not required`, and confirm.
16. As `shrey123@gmail.com` (**Catalog Proposer**), open **Items → Sub-Categories → + Propose Sub-Category**. Choose parent `Frozen Foods`; enter `Frozen Vegetables`; submit.
17. As `divyang123@gmail.com` (**Catalog Checker**), open **Approvals → Sub-Categories**, open `Frozen Vegetables`, and click **Approve**.
18. As `shrey123@gmail.com` (**Catalog Proposer**), propose sub-category `Frozen Desserts` under `Frozen Foods`.
19. As `divyang123@gmail.com` (**Catalog Checker**), reject `Frozen Desserts` in **Approvals → Sub-Categories** with reason `Sub-category not required`.

### Brands and products

20. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Items → Brands → + Add Brand**. Enter **Brand Name:** `Haldiram's`; leave **Brand Origin / Category** at its default; click **+ Save Brand**.
21. Log in as `shrey123@gmail.com` (**Catalog Proposer**). Open **Items → Brands → + Propose Brand**. Enter `Mother Dairy`; submit.
22. Log in as `divyang123@gmail.com` (**Catalog Checker**). Open **Approvals → Brands**, open `Mother Dairy`, and click **Approve**.
23. As `shrey123@gmail.com` (**Catalog Proposer**), propose brand `Nourish Organics`. As `divyang123@gmail.com` (**Catalog Checker**), reject it in **Approvals → Brands** with reason `Brand not required`.
24. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). For every Dmart row below, open **Items → Products → + Add Product**, enter the row values in **Product Name**, **Category**, **Sub-Category**, **Brand**, **SKU Code**, and **Unit of Measure**; set **Low Stock Alert Level:** `5`; leave **Barcode** blank; keep GST and stock rotation defaults; choose **No, Non-Returnable**; click **Create & Save Product**. Leave stock at zero.

   | Product Name | Category | Sub-Category | Brand | SKU Code | Unit |
   |---|---|---|---|---|---|
   | India Gate Dubar Basmati Rice 5kg | Food & Grocery | Rice & Grains | India Gate | `IG-DUBAR-5KG-2601` | kg |
   | Amul Masti Dahi 400g | Dairy products | Butter & Cheese | Amul | `AMUL-MASTI-DAHI-400G-2601` | piece |
   | Tata Tea Gold 250g | Beverages & Drinks | Tea & Coffee | Tata Consumers | `TATA-TEA-GOLD-250G-2601` | piece |
   | Parle Monaco Salted Biscuits 200g | Snacks & Packaged Foods | Biscuits & Cookies | Parle | `PARLE-MONACO-200G-2601` | piece |
   | Colgate MaxFresh Red Gel 150g | Personal Care & Hygiene | Oral Care | Colgate | `COLGATE-MAXFRESH-150G-2601` | piece |
   | Surf Excel Matic Front Load 1kg | Home Care | Laundry Care | Surf Excel | `SURF-MATIC-FL-1KG-2601` | piece |
   | Saffola Active Oil 1L | Food & Grocery | Edible Oils & Ghee | Saffola | `SAFFOLA-ACTIVE-1L-2601` | L |
   | Tata Salt Lite 1kg | Food & Grocery | Salt & Seasoning | Tata Consumers | `TATA-SALT-LITE-1KG-2601` | kg |
25. As `shrey123@gmail.com` (**Catalog Proposer**), open **Items → Products → + Propose Product**. Enter **Product Name:** `Mother Dairy Classic Curd 400g`; choose an active dairy category/sub-category and brand `Mother Dairy`; **SKU Code:** `MOTHER-DAIRY-CURD-400G`; **Unit of Measure:** `piece`; **Low Stock Alert Level:** `5`; leave barcode blank; choose **No, Non-Returnable**. Submit.
26. As `divyang123@gmail.com` (**Catalog Checker**), open **Approvals → Products**, open the curd request, and click **Approve**.
27. As `shrey123@gmail.com` (**Catalog Proposer**), propose `Haldiram's Moong Dal 200g` with an active category, sub-category and brand, SKU `HALDIRAM-MOONG-DAL-200G`, unit `piece`, alert `5`, barcode blank, non-returnable. Submit.
28. As `divyang123@gmail.com` (**Catalog Checker**), reject the Moong Dal proposal in **Approvals → Products** with reason `Product not required`.
29. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Items → Products**, edit `Haldiram's Aloo Bhujia 200g`, change **Low Stock Alert Level** to `6`, and click **Save Product Changes**.
30. Archive that product from its row actions. Open the Archived filter and restore/unarchive it.
31. As Store Admin, open **Items → Products → + Add Product**. Beside **Category**, click **+ New** and create `Quick Snacks`. Beside **Sub-Category**, create `Quick Namkeen` under `Quick Snacks`. Beside **Brand**, create `Quick Foods`. Click each modal’s save button; close the product form without saving a product.
32. As `shrey123@gmail.com` (**Catalog Proposer**), open **Items → Products → + Propose Product**. Use each inline **+ New** control to propose category `Local Foods`, sub-category `Local Snacks`, and brand `Local Treats`. Submit each inline form. As `divyang123@gmail.com` (**Catalog Checker**), approve each request in its matching **Approvals** section.

### Suppliers, PR, PO, and GRN

33. Log in as `priyanair123@gmail.com` (**Supplier Coordinator**). Open **Purchases → Suppliers → + Add Supplier**. Enter **Company / Distributor Name:** `Western Staples Distributors`; add phone `9283289323` and GSTIN `24AAOUHDFJKB1Z5` if those fields are required; select rice, tea, biscuits, and salt under **Products supplied**; leave other fields at defaults; click **+ Add Supplier**.
34. As Supplier Coordinator, add three suppliers using **Purchases → Suppliers → + Add Supplier**: `Western Dairy Distributors` (phone `9876543210`, GSTIN `27BBPQRJ4567C1Z5`, select the Dmart dahi product); `CleanHome Consumer Products` (phone `9123456780`, GSTIN `29CCXYZK7890D1Z2`, select Colgate and Surf Excel); `Saffola Foods Distributor` (phone `9876501234`, GSTIN `24DDABCJ1234E1Z7`, select Saffola oil). For each, enter the name in **Company / Distributor Name**, use the listed phone/GSTIN if required, leave other fields at defaults, and click **+ Add Supplier**.
35. Log in as `omdesai123@gmail.com` (**Inventory Manager**). Open **Purchases → Purchase Requisitions → Create PR**. Set **Priority Level:** `NORMAL`; add India Gate Dubar rice SKU `IG-DUBAR-5KG-2601`, quantity `40`; enter **Requisition Notes / Justification:** `Rice replenishment`; click **Submit PR to Purchase Manager**.
36. Log in as `aaravmehta123@gmail.com` (**Purchase Manager**). Open the PR, choose **Approve** in the rice row’s **Decision**, set approved quantity `40`, and click **Save review**.
37. As Inventory Manager, create a second PR for Parle-G, quantity `5`, note `Biscuits replenishment`. As Purchase Manager reject it in the row’s **Decision** and click **Save review**.
38. As Inventory Manager, submit another rice PR for quantity `40`. As Purchase Manager approve quantity `25` and save the review.
39. Log in as `rameshpatel123@gmail.com` (**Purchase Executive**). Open **Purchases → Purchase Orders → + Create Purchase Order**. In **Order source**, select the fully approved 40-rice PR; select `Western Staples Distributors`; enter **Unit Cost (₹):** `55`; set expected delivery tomorrow; enter **Godown Delivery Notes:** `Rice replenishment`; click **Submit PO for Approval**.
40. As Purchase Manager, open the PO, click **Review PO → Approve PO**, and confirm its approved status and linked PR.
41. As Purchase Executive, create a **Direct PO — no requisition** for Saffola oil, supplier `Saffola Foods Distributor`, quantity `2`, unit cost `150`, delivery tomorrow, notes `Oil order for review`; submit. As Purchase Manager reject it using **Review PO → Reject PO**.
42. As Purchase Executive, create another Direct PO for Saffola oil, quantity `20`, same supplier and cost; submit. As Purchase Manager approve it.
43. Log in as `sureshpatel123@gmail.com` (**Receiving Officer**). Open **Purchases → Goods Inward (GRN)** or the approved rice PO → **Receive / Create GRN**. Receive `20` accepted, `0` damaged; enter invoice `WSD-RICE-01`, today’s date, MRP `75`; submit. Confirm stock increased by 20 and PO is partial.
44. Receive the remaining `20` against the same PO with invoice `WSD-RICE-02`; submit. Confirm PO complete and stock total increased by 40.
45. As Inventory Manager, submit a PR for the Dmart dahi product, quantity `24`; as Purchase Manager approve all 24. As Purchase Executive create a PO for those 24 from Western Dairy Distributors at unit cost `35`; as Purchase Manager approve it. As Receiving Officer receive `12` accepted, `0` damaged, MRP `60`, future expiry, invoice `DAHI-INV-01`; submit. Confirm partial PO and stock +12. Receive the remaining 12 with invoice `DAHI-INV-02` and a later expiry date. Confirm complete PO and total stock +24.
46. As Inventory Manager, submit a PR for Tata Salt Lite SKU `TATA-SALT-LITE-1KG-2601`, quantity `10`; as Purchase Manager approve all 10. As Purchase Executive create a PO for those 10 units from Western Staples Distributors at unit cost `18`; as Purchase Manager approve it. As Receiving Officer receive `8` accepted and `2` damaged in the first GRN; submit. Receive replacement `2` in a second GRN. Confirm only accepted stock is available and the PO closes at 10 accepted.

### Price and sale

47. Log in as `shiv1spatel2124@gmail.com` (**Store Admin**). Open **Items → Price Management**, search the rice SKU, open it, enter **New selling price (₹):** `65`, click **Save selling price**, then **Confirm & save**. Repeat for dahi `45`, tea `60`, Parle-G `15`, Colgate `60`, Surf Excel `90`, Tata Salt Lite `25`, and Saffola Active oil `175`.
48. Log in as `sahil123@gmail.com` (**POS Cashier**). Open **Sales → POS**, start a register if prompted, add 2 rice and 1 Saffola oil, and complete a cash sale without customer details.
49. Open **Sales → Sales History** and confirm the bill. As Inventory Manager, open **Inventory → Stock Movement Ledger** and confirm stock fell by 2 rice and 1 oil.

## Reliance SMART Bazaar

Repeat steps 1–49 with these account substitutions: Store Admin `shiv2spatel2124@gmail.com`; Ops Lead `jayesh123@gmail.com`; Catalog Proposer `meerashah123@gmail.com`; Catalog Checker `ritesh123@gmail.com`; Purchase Manager `devpatel123@gmail.com`; Purchase Executive `sujal123@gmail.com`; Receiving Officer `akshit123@gmail.com`; Inventory Manager `manavshah123@gmail.com`; Supplier Coordinator `ishadesai123@gmail.com`; POS Cashier `preet123@gmail.com`. In step 6 create **Nayan Patel**, `nayanpatel123@gmail.com`, password `NayanPatel@123`; in steps 7–8 propose/approve **Hiral Shah**, `hiralshah123@gmail.com`, password `HiralShah@123`. Use the same product form fields as step 24, with these Reliance-specific rows instead of the Dmart rice, dairy, and oil rows:

| Product Name | Category | Sub-Category | Brand | SKU Code | Unit |
|---|---|---|---|---|---|
| India Gate Dubar Basmati Rice 5kg | Food & Grocery | Rice & Grains | India Gate | `IG-DUBAR-5KG-2601` | kg |
| Use existing Amul Taaza Toned Milk 1L product | Existing dairy category | Existing milk sub-category | Amul | Existing SKU | carton |
| Fortune Sunflower Oil 5L | Food & Grocery | Edible Oils & Ghee | Fortune | `FORTUNE-SUNFLOWER-5L-2601` | L |

For Reliance, create the remaining shared rows from step 24 with the same listed values, replacing Saffola with the `Fortune Sunflower Oil 5L` row above. In step 34 create `Mumbai Dairy & Foods` for the existing milk item, `Coastal Retail Distributors` for Colgate/Surf Excel, and `Fortune Distributors` for the Fortune oil. In steps 41–42 use the Fortune supplier and oil, quantity `2` then `20`, unit cost `465`; reject the first PO and approve the second. In step 45 receive the existing milk item in two GRNs of 12 each, unit cost `25`, MRP `35`, future expiry, invoices `MDF-MILK-01` and `MDF-MILK-02`. Set Fortune oil selling price `550` and existing milk selling price `30`. Do not create another Reliance milk product.

Use `Hiral Shah` / `hiralshah123@gmail.com` for the staff proposal instead of Karan. Use `Fortune Distributors` and `Mumbai Dairy & Foods` as suppliers. Use invoice numbers `MSW-RICE-01`, `MSW-RICE-02`, and `MDF-MILK-01` / `MDF-MILK-02`.

## Store separation

50. Log in as `shrey123@gmail.com` (**Dmart Catalog Proposer**) and search for Reliance SKU `FORTUNE-SUNFLOWER-5L-2601`; confirm it is not listed.
51. Log in as `meerashah123@gmail.com` (**Reliance Catalog Proposer**) and search for Dmart SKU `SAFFOLA-ACTIVE-1L-2601`; confirm it is not listed.
