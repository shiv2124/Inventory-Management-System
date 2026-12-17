# Star Bazaar local flow test

Use the existing seven products and staff accounts. Do not create duplicate products or users. The screenshot shows no barcodes, FIFO rotation, and Non-Returnable for all seven products; keep those values. UOM, GST, and reorder levels are not visible there, so keep their existing values.

## Products already in the catalog

| Product | Category → sub-category | Brand | SKU | Barcode |
| --- | --- | --- | --- | --- |
| Amul Gold Milk 1L | Dairy → Milk | Amul | `AML-TZ-1L` | None |
| Amul Masti Dahi 400g | Dairy → Curd & Yogurt | Amul | `AML-DAHI-400` | None |
| Amul Taaza Milk 500ml | Dairy → Milk | Amul | `AML-TZ-500` | None |
| India Gate Basmati Rice 5kg | staples → Rice | India Gate | `RICE-IND-05` | None |
| Parle Monaco 200g | Snacks → Biscuits | Parle | `PARLE-MONACO-200` | None |
| Parle-G Biscuits 100g | Snacks → Biscuits | Parle | `PARLE-BI-100` | None |
| Surf Excel Matic 1kg | Home Care → Laundry Detergent | Surf Excel | `SURF-EXCEL_001` | None |

## Existing staff and RBAC

Use the password set when each account was created. The Add User screenshot shows `Mart@2026` as the initial value, but change it if you entered another password.

| Staff account | Email shown in directory | Role | Test responsibility |
| --- | --- | --- | --- |
| Dev Patel | `shiv3spatel2124@gmail.com` | Store Admin | Create/approve roles, set margins/prices, approve PRs and POs |
| Aarav Mehta | `aarav123@gmail.com` | Store Operations Lead | Manage users/roles and supplier directory |
| Kavya Shah | `kavya123@gmail.com` | Catalog Clerk | View/edit product and catalog records |
| Rohan | `rohan123@gmail.com` | Purchase Executive | Create PR and prepare supplier POs |
| Neha | `neha123@gmail.com` | Goods Receiver | Receive and record GRNs |

If you need to recreate a role, assign only the matching permissions:

- **Store Operations Lead**: Staff Accounts: Manage; Roles & Permissions: Manage; Products: View; View Stock & Low-Stock Alerts; Purchase Requisitions: View; Purchase Requisitions: Approve; Purchase Orders: View; Purchase Orders: Approve; Manage Suppliers Directory.
- **Catalog Clerk**: Products: View; Products: Create (Live); Products: Edit Details; Categories: View; Categories: Create (Live); Categories: Edit; Sub-Categories: View; Sub-Categories: Create (Live); Sub-Categories: Edit; Brands: View; Brands: Create (Live); Brands: Edit; View Stock & Low-Stock Alerts.
- **Purchase Executive**: Products: View; View purchase cost; View Stock & Low-Stock Alerts; Purchase Requisitions: View; Purchase Requisitions: Create; Purchase Orders: View; Purchase Orders: Create; Manage Suppliers Directory.
- **Goods Receiver**: Products: View; View purchase cost; View Stock & Low-Stock Alerts; Purchase Orders: View; Goods Inward (GRN): View; Goods Inward (GRN): Receive & Log; Record packaging MRP; View printed stock MRP.

## Margin and advance-price checks

The Star Bazaar store fallback is 5%.

1. As Store Admin, set **Dairy** category minimum margin to **8%**.
2. Set **Milk** sub-category minimum margin to **12%**. Milk products should resolve to the more specific 12% rule.
3. Set product minimum margin to **15%** on **India Gate Basmati Rice 5kg** and **Surf Excel Matic 1kg**. Check that the preview shows each product moving from the store fallback to its product rule. Dahi remains on the Dairy category rule so the category test has an affected product.
4. Before receiving stock, save selling prices for **Amul Taaza Milk 500ml: ₹29** and **Parle-G Biscuits 100g: ₹9**. These are preconfigured prices; with zero on-hand quantity, neither should be sellable in POS yet.

## Four supplier records

Add all as **ACTIVE**, country **India (+91)**, payment terms **Net 15 Days**, and select the products listed for each supplier in the supplier form. Email addresses use the reserved `.example.com` domain for local test data.

| Supplier | Contact | Email | Phone | GSTIN | Address | Link these products |
| --- | --- | --- | --- | --- | --- | --- |
| Star Dairy Distributors | Meera Shah | `orders@stardairy.example.com` | `+91 9876500011` | `24AABCD1234E1Z5` | 12 Market Road, Ahmedabad, Gujarat | All three Amul products |
| Star Staples Supply | Kiran Patel | `orders@starstaples.example.com` | `+91 9876500012` | `27AABCE2345F1Z6` | 8 Grain Market, Mumbai, Maharashtra | India Gate Basmati Rice 5kg |
| Star Snacks Wholesale | Nitin Rao | `orders@starsnacks.example.com` | `+91 9876500013` | `29AABCF3456G1Z7` | 4 Wholesale Lane, Bengaluru, Karnataka | Parle Monaco 200g; Parle-G Biscuits 100g |
| Star Homecare Supply | Pooja Shah | `orders@starhomecare.example.com` | `+91 9876500014` | `24AABCG4567H1Z8` | 17 Industrial Estate, Surat, Gujarat | Surf Excel Matic 1kg |

## PR → PO → GRN test

As **Rohan**, create one Normal priority PR with these quantities and note `Star Bazaar flow test`:

| Product | PR quantity | Supplier | PO unit cost | Batch MRP | Expiry |
| --- | ---: | --- | ---: | ---: | --- |
| Amul Gold Milk 1L | 12 pcs | Star Dairy Distributors | ₹54 | ₹66 | `2027-01-20` |
| Amul Masti Dahi 400g | 12 pcs | Star Dairy Distributors | ₹32 | ₹40 | `2027-01-05` |
| Amul Taaza Milk 500ml | 24 pcs | Star Dairy Distributors | ₹25 | ₹30 | `2027-01-20` |
| India Gate Basmati Rice 5kg | 5 packs | Star Staples Supply | ₹420 | ₹600 | `2028-12-31` |
| Parle Monaco 200g | 20 packs | Star Snacks Wholesale | ₹12 | ₹20 | `2027-09-30` |
| Parle-G Biscuits 100g | 20 packs | Star Snacks Wholesale | ₹8 | ₹10 | `2027-09-30` |
| Surf Excel Matic 1kg | 6 packs | Star Homecare Supply | ₹110 | ₹160 | `2028-12-31` |

1. As **Dev Patel (Store Admin)**, approve the PR and assign it to **Rohan**.
2. As **Rohan**, prepare the supplier orders, selecting the mapped supplier and unit cost for each line. The app may group them into four supplier POs. Submit them.
3. As **Dev Patel**, approve each PO.
4. As **Neha**, receive the delivered quantities with zero damaged. Record each batch MRP and expiry above. Check that Taaza and Parle-G already have their saved selling prices.
5. Set the remaining selling prices after receipt: Gold Milk **₹62**, Dahi **₹35**, Rice **₹500**, Monaco **₹15**, Surf Excel **₹135**. Expected gross margins are above their active minimum policies.
6. Review each product’s batch status. If a valid receipt remains **Pricing pending**, sign in as **Dev Patel** and use **Apply active price to stock** on that product’s batch panel. Confirm it becomes sellable in stock/POS. This explicit action is needed for eligible pending receipts in the current flow. All seven products need positive price and accepted on-hand stock before they can be rung up.

Use these names, prices, phone numbers, GSTINs, and dates only as local test data. Adjust the entered UOM if the current product form uses a different unit; quantities and costs are per product unit shown in the form.
