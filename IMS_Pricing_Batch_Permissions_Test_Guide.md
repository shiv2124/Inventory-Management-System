# IMS pricing, batches, permissions and Firebase-read test guide

Prepared 10 December 2026. Use this guide for the new pricing/stock features. You do not need to repeat every role, catalog, supplier or maker-checker test from the older guide.


## Start here: updated page locations

- **Items → Products → Manage Pricing** is the main pricing workspace. Existing pricing/margin authorities can access it; the new **View Price Management** permission can give a separate read-only worklist without financial visibility or editing rights.
- Product Details now shows permitted pricing summaries with a link. Open a product in Price Management, enter a new price, choose **Check impact**, review each receipt, then **Save selling price**. The Save button is blocked for remaining eligible lower-MRP stock or incomplete stock allocation. Keyboard sequence: Enter in price → Check impact; Enter → preview and Save focus when valid; final Enter → save.
- Stock Overview retains Healthy/Low/Out-of-stock/Pipeline and adds the independent **Availability** filter. Filters combine. Open a filtered product to see matching batches/receipts; batch and receipt rows are visible directly in a full-width grouped table, showing supplier, invoice, GRN, original received quantity and remaining quantity. The **View pricing issue** action opens the same product in Manage Pricing; existing batch/receipt context links remain supported.
- Receipt cost, margin and pricing actions are shown in Price Management, not Stock Details. Financial fields require their own permissions. A worklist-only user cannot see them.
- GRN now returns a persistent, dismissible confirmation and accepted-unit count. Pending work appears through the existing live snapshots in the sidebar badge and stock/dashboard attention links. No email/push service is implied.
- **Needs attention** and the notification count include pricing-pending products only. Unallocated stock stays in Stock Overview and does not increase the pricing count. **All products** includes those zero-stock/unpriced products. Multiple simultaneous receipt issues are shown together.
- Existing older receipt records may lack original quantities or document display numbers. The UI uses saved source records where available and shows unavailable/IDs where they are missing; no historical facts are invented. New GRNs preserve original received quantities and document numbers.

### PM1 — new workspace checks

1. In Needs attention, search for the test invoice/GRN/supplier. Open the matched product; the matching receipt is highlighted in the visible table.
2. Keep only the worklist and issue dropdowns plus sorting. Search by category, subcategory, brand, supplier or document number. Choose All products to find the unpriced zero-stock test product. These display interactions must not call a gateway reload.
3. In Stock Overview, combine Low Stock with Pricing pending. Confirm the matching quantity appears beneath physical stock, then open the product. Read the pending batch’s visible source rows.
4. Open View pricing issue, confirm the same product’s pending receipt rows are shown, and inspect the price-impact table before saving. Check the View stock link returns to the same context.
5. Check a permitted GRN/PO link opens its existing detail card. Users without the document permission must not get that action.
6. As View Price Management only, verify quantities/source rows remain usable while price, MRP, cost, margin and editing controls remain hidden unless individually permitted. As stock-only user, purchase costs/margins must remain absent in the receipt table.

## 1. First: keep the Firebase usage comparison meaningful

The screenshots show about **23K daily reads** in one view and **59K total reads over several days** in another. The second view also shows **11 peak connections** and **174 peak snapshot listeners**. Those peaks need not have occurred simultaneously. These charts do not identify which particular user/action caused each read, or prove that the current app is still polling.

Known sources of usage:

- Initial login loads the documents allowed for that account. One network request can return many documents, so six network requests do not mean six billable document reads.
- Each open app session receives its own updates. Repeated reloads, multiple users/tabs and reconnects can repeat initial reads.
- Firestore Rules may read the user, role and validation documents. These dependent reads also count. Writes can therefore require reads as well.
- Prior audit/backups, Rules checks against live data and the one-time setup of 23 stocked products used live reads. The stock setup committed 204 writes. Its local emulator tests did not use production quota.
- Firebase Console document browsing also contributes to usage. Network `Listen/channel` traffic is not a one-for-one document-read meter.

Read reductions in the current code:

- No availability/receiving polling timer. Display data stays in permission-scoped listeners.
- Opening product/stock details, filtering/searching lists and moving between loaded pages uses existing snapshots.
- Price/GRN/POS operations load metadata for involved products and their category hierarchy, rather than the entire pricing-version/category collections.
- Repeated reads of the same document within one transaction attempt are reused. A retry performs fresh reads.
- A margin-policy save still writes three metadata documents, without rewriting all product bindings.
- Authoritative stock, price and permission checks at save/checkout remain enabled. This change does not promise zero reads on mutations.

Firebase explains [listener, reconnect and security-rule dependent-read charging](https://firebase.google.com/docs/firestore/pricing). It also explains [monitoring and Console-related usage](https://firebase.google.com/docs/firestore/monitor-usage). The reduction is in unnecessary application reads; no exact future daily percentage can be guaranteed.

### U1 — compare one session, then one additional session

1. Close old IMS tabs; open the updated app once and reload once to replace old JavaScript. Leave Firebase Console on Usage, not a document collection.
2. Sign in as owner. Wait until data finishes loading. Record the Usage reading/time; reporting may be delayed.
3. Leave the page idle for ten minutes. Do not reload, switch users or perform saves. In DevTools Network, normal Firestore channel traffic can continue; there must be no repeating application availability/receiving scan every 15/20 seconds.
4. Open/close the same product card and stock card ten times. Search/filter ten times and move between already-loaded sidebar pages. Expected: no new gateway data-fetch loop for these display actions.
5. Change one product price once using a valid value, then restore it once. Reads are expected for these two real mutations. Wait for completion; do not repeatedly click Save.
6. For the multi-user checks below, add only one second session. Each login/session adds some reads. Close/sign out that session when its checks are complete.
7. Record the comparison after allowing the Usage chart to update. Compare equivalent time windows and user counts. A delayed daily total cannot measure one click accurately.

Do not disable Rules or download all hidden financial fields to reduce reads. Do not turn off authoritative checkout checks or enable offline sales as a workaround. No live data/roles/Rules need to be deleted for this test.

## 2. Test preparation and record sheet

The retained [existing-stock demo values](docs/Existing_Stock_Demo_Values.csv) provide the original 23-product cost/MRP/price reference.

These tests create real test POs, GRNs and possibly sales in your Firebase project when you follow them. Use identifiable test invoices and small quantities. Do not delete existing history or recreate the prepared 597 units. The stock setup and UI changes did not change existing quantities during implementation; the baseline below comes from the earlier saved setup, so write down the values currently visible before testing.

Record each test's product, starting physical/sellable/pending/blocked/unallocated quantities, active price, minimum-rule source, batch count, PO/GRN/invoice numbers, result and screenshot/error.

| Product | Prepared baseline | Use |
|---|---|---|
| Aashirvaad Atta 1kg | 30 units; cost ₹35; MRP ₹50; price ₹45; minimum 10% | Existing-stock price limit and adding a higher-MRP batch |
| Amul Masti Dahi 400g | 20 units; cost ₹20; MRP ₹30; price ₹28; minimum 5% | Inspect prepared batch/receipt cost without changing anything |
| Parle-G Biscuits 100g | 50 units; MRP ₹20; price ₹15; costs ₹10/₹12 | Existing separate receipt costs within a batch |
| Tata Tea Gold 100g | Previously zero stock; existing price ₹55 | Eight GRN rows, multiple batches and two delivery costs |
| Logitech M170 Wireless Mouse | Previously zero stock; existing price ₹550 | Low-margin delivery, then price correction |
| New `TEST No Price Item` | Create with unique SKU `TEST-NOPRICE-20261210` | Genuine missing-selling-price and expiry tests |

If the baseline differs, calculate from your written starting quantities instead of expecting these exact totals. A zero-stock product can already have a saved selling price; do not assume it is unpriced. Do not remove an existing price through Firebase Console to simulate a missing price.

Use invoices `TEST-TEA-01`, `TEST-TEA-02`, `TEST-MOUSE-01`, `TEST-ATTA-01`, `TEST-NOPRICE-01`. Invoice date must be valid. Use future expiry dates below only while they are still future dates; otherwise move them forward. Costs/MRPs are demo inputs, not real supplier/pack facts.

## 3. Users and permission checks

Owner sets up temporary test roles/users through the existing role/user workflow. Complete any existing approval steps normally. Record original role assignments; restore them after testing. This guide does not change your roles automatically.

The permission picker adds prerequisites. Review the final checked permissions before saving; do not expect a role to keep a permission while its required visibility permissions are unchecked.

| Test role | Main permissions to select | Expected access |
|---|---|---|
| Catalog proposer | Products: Propose; Categories: Propose; Subcategories: Propose; relevant view permissions | Propose catalog entries; no financial policy or selling-price authority |
| Catalog checker | Relevant Products/Categories/Subcategories: Approve and view permissions | Approve another person's catalog proposals; no automatic financial authority |
| Buyer | Purchase Orders: Create; required supplier/catalog access | Purchase cost and PO totals; no selling-price or margin-policy management |
| PO checker | Purchase Orders: Approve | Approved purchasing costs; retain existing independent-checker behavior |
| Receiver | Goods Inward (GRN): Receive & Log | Accepted/damaged quantities, printed MRP and expiry; no purchase cost, selling price or gross margin |
| Stock viewer | Stock Overview/view stock; catalog views | Quantities/status/batch expiry; no receipt costs; no MRP unless View printed stock MRP is also granted |
| Price manager | Manage selling prices | Active price/direct price save; prerequisites include cost, MRP, selling-price and margin visibility; no catalog creation or margin-policy management unless separately granted |
| Margin manager | Manage minimum-margin policies | Manage inherited thresholds; no catalog creation/proposal/approval or selling-price management unless separately granted |
| Cashier | Access POS Billing Screen | Sellable products, customer prices and required MRP visibility; no purchase cost or gross margin |

Internal IDs if needed: `pricing_approve` means **Manage selling prices**, not a checker step; `margin_manage`, `margin_view`, `margin_exceptions`, `products_view_cost`, `selling_price_view`, `mrp_view`, `mrp_record`, `po_create`, `po_approve`, `grn_create`, `stock_view`, `pos_billing`.

### P1 — catalog creation and financial authority stay separate

- [ ] Catalog proposer opens Add Product/Add Category/Add Subcategory. Catalog fields work; financial-management controls are not granted by proposal permission.
- [ ] Proposer cannot approve their own proposal. Existing checker approves it; it appears in the appropriate catalog page as before. Check one representative proposal rather than repeating all old catalog tests.
- [ ] Margin manager without create/propose permissions can change a rule on an approved existing record but cannot create/propose/approve a catalog record merely because they manage margins.
- [ ] A user with both sets of permissions can do both, using the separate controls. Saving a margin does not rename a category or approve a proposal.
- [ ] Brand management remains unchanged; there is no brand-specific margin hierarchy.

### P2 — financial visibility

- [ ] Receiver sees MRP entry in GRN, but no purchase-cost/selling-price/margin columns or accepted-value total.
- [ ] Stock viewer without `mrp_view` sees permitted batch quantities/expiry without MRP. Add only MRP visibility: MRP appears, receipt costs remain hidden.
- [ ] Cashier cannot see Receipt costs, purchase costs, policy editor or margin percentages.
- [ ] Price manager can save a valid price directly; there is no Request/Approve/Ready for shelf-label step.
- [ ] Margin manager without price authority cannot change the active selling price.
- [ ] Revoke a permission using owner in the other session. After role updates arrive, the restricted control/data must disappear or access be denied. Closing/reopening the card must not restore it.
- [ ] Sign out and sign in as a less-privileged user in the same browser. Previously visible financial details must not remain displayed.

## 4. Purchase-cost validation before saving a PO

Use Tata Tea, quantity 16, and a supplier linked to it. If supplier coverage is missing, add the product through the supplier's existing edit flow. Use an existing approved PR if one already requests these units; otherwise use Direct PO and provide the existing required reason. Do not create duplicate POs for the same test units.

### C1 — Create PO and Prepare PO from PR

Try each invalid cost in the form, then correct the same draft:

| Unit cost | Expected result |
|---|---|
| Blank / spaces | Cannot save; request purchase cost |
| ₹0 / ₹0.00 | Cannot save; cost must be greater than zero |
| Negative value | Input or validation prevents a negative saved cost |
| ₹40.123 | Must not silently save an amount with more than two decimal places |
| Non-numeric text | Numeric control rejects it or validation stops saving |
| ₹40 / ₹40.50 | Valid monetary input; other normal checks still apply |

- [ ] Each invalid attempt creates no new PO, counter allocation or incoming-stock increment. Opening/closing a draft does not create a PO.
- [ ] Try blank/zero in **Prepare Purchase Orders from PR** too. With multiple supplier groups, one invalid cost must stop submission before any supplier PO is created.
- [ ] Final valid Tea PO: **16 units × ₹40 = ₹640**. Only unit purchase cost and purchasing totals appear; no MRP/selling-price/margin fields.
- [ ] Complete existing PO approval as required. The receiver must be a different person from the PO creator under the existing staff rule.
- [ ] If testing the legacy Spot Purchase form, blank/zero cost is also rejected. That form is not the batch-pricing pilot; use PO → GRN for the batch tests below.

No change to historical purchase costs should occur from a selling-price or margin-policy edit.

## 5. GRN validation and eight-row batch display

### G1 — test invalid entries in the same draft first

Open the 16-unit Tea PO as receiver. The blank default quantity/MRP/expiry row is a draft, not stock.

| Entry/action | Expected response and database effect |
|---|---|
| Missing invoice number | Stop submission; request invoice number; no stock credit |
| Invalid/missing invoice date | Stop submission; request valid date |
| Accepted 16, an accepted row's MRP blank or 0 | Stop submission; every accepted group needs printed MRP |
| Accepted 16 but row quantities total 15 or 17 | Stop submission; row total must match accepted quantity |
| Accepted + damaged exceeds 16 outstanding | Stop submission; cannot receive beyond outstanding quantity |
| Negative/fractional quantities | Must not save invalid quantities; controls may normalize input to a whole nonnegative value—check the resulting value |
| No accepted or damaged units | Stop submission; no empty receipt |
| Damaged-only, accepted 0 | No accepted MRP/expiry allocation is required; damaged units do not become sellable stock |
| Blank expiry | Allowed for goods configured without required expiry. Current product forms do not automatically force expiry just because an item is food |
| Valid date already in the past | Can record physically received stock, but it must be blocked/expired rather than sellable |

Do not submit the damaged-only/past-expiry variants on this Tea PO if you want the exact 16-unit scenario below. They have a separate optional test in section 9.

### G2 — submit these eight rows once

Enter accepted **16**, damaged **0**, invoice **TEST-TEA-01**. Use **Add another row**. The button splits existing accepted units; edit row quantities so their total stays 16.

| Row | Quantity | Printed MRP | Expiry |
|---|---:|---:|---|
| 1 | 2 | ₹60 | 2027-06-30 |
| 2 | 2 | ₹60 | 2027-07-31 |
| 3 | 2 | ₹65 | 2027-07-31 |
| 4 | 2 | ₹65 | 2027-08-31 |
| 5 | 2 | ₹60 | 2027-09-30 |
| 6 | 2 | ₹65 | 2027-10-31 |
| 7 | 2 | ₹60 | 2027-11-30 |
| 8 | 2 | ₹60 | 2027-06-30 |

- [ ] All eight rows remain usable; controls fit, remove affects the intended row, modal scroll and footer remain usable.
- [ ] Submit once. Physical stock increases by **16 exactly**, not once per click. Reopening shows the PO's updated received quantities.
- [ ] Stock Details shows **seven batches**, not eight: rows 1 and 8 merge into **4 units, MRP ₹60, expiry 2027-06-30**. The other six groups contain 2 units each.
- [ ] Same expiry with different MRP remains separate (rows 2/3). Same MRP with different expiry remains separate.
- [ ] Newly received units initially need pricing validation. GRN completion itself does not automatically certify them for POS on Spark.
- [ ] As price manager, use **Apply active price to stock**. With active price ₹55, cost ₹40 and inherited minimum 10%, margin is **27.27%**: all 16 become sellable. If your inherited minimum differs, record/correct the intended test policy before expecting this result.
- [ ] Cashier sees Tea at ₹55 with 16 sellable units; no receipt-cost breakdown appears in the customer catalog.

### G3 — same batch, different delivery cost

1. Create/approve a second Tea PO: **4 units at ₹45**, total ₹180.
2. Receive invoice **TEST-TEA-02**: accepted 4, damaged 0, MRP ₹60, expiry **2027-06-30**.
3. Expected physical quantity **20**. Batch count remains **seven**. The June/MRP60 batch becomes **8 units**.
4. Before pricing validation: previous 16 can remain sellable; new 4 are pending. Apply active price to stock. At ₹55, the new receipt's margin is **18.18%**, so it passes a 10% minimum.
5. Expected sellable **20**, pending/blocked/unallocated **0**. Receipt costs retains separate delivery records: the matching June batch has 4 units from the ₹40 receipt and 4 from the ₹45 receipt. Changing cost did not create a new batch.

Batch grouping is **product + printed MRP + expiry**. Purchase cost, supplier, invoice and a changed active selling price do not by themselves create another batch. These are internal groups, not manufacturer batch numbers.

## 6. Selling-price checks with different MRPs

### S1 — Tea: both MRPs allow the same price

- [ ] At active price ₹55, both ₹60-MRP and ₹65-MRP Tea batches can be sellable.
- [ ] Try **₹61** in Items → Products → Manage Pricing → product → New selling price. Expected: remaining ₹60-MRP stock blocks activation. Price stays ₹55; no stock moves and no price is scheduled.
- [ ] Try **₹60**. It respects both MRPs and the demo costs/margin minimum. Expected: active price becomes ₹60 and eligible stock uses ₹60 in POS. Batch MRP values remain ₹60/₹65.
- [ ] Restore **₹55** for later examples. Price history records successful changes, not rejected attempts.
- [ ] Blank, 0 or negative selling price must not activate. If another manager changes the price while your card is open, an outdated version must not overwrite it silently; use the displayed current value and retry after refresh.

### S2 — existing Aashirvaad stock plus a higher-MRP receipt

1. Inspect its prepared 30 units: MRP ₹50, price ₹45, cost ₹35. Try price **₹52**: reject while those eligible ₹50 packs remain.
2. Optional valid check: set **₹48**, then restore **₹45**. Neither action changes quantity, MRP, expiry or historical cost.
3. Purchase **5 additional units at ₹40**, then GRN **TEST-ATTA-01**, MRP **₹55**, expiry **2027-12-31**. Starting from the unchanged baseline, physical becomes **35**, with a separate higher-MRP batch.
4. Apply active price ₹45 to stock. Its new receipt margin is **11.11%**, so at 10% minimum all 35 can be sellable.
5. Try **₹52** again: still reject because the older ₹50-MRP units remain. New ₹55 packs do not make that price safe for the old packs.
6. **₹50** is a possible common test price that respects both MRPs and these costs. Save if desired, inspect POS, then restore ₹45.

There is no staged per-batch price or automatic later activation. Once low-MRP stock genuinely reaches zero, a trusted person must save the higher price manually. The app does not currently send a dedicated “old MRP cleared” notification or offer a batch-block/unblock button. Do not test a nonexistent control or edit Firebase records to bypass this protection. Use a new small-quantity test product if you want to sell all low-MRP units without consuming the existing 30 packs.

## 7. Low margin versus missing selling price

### M1 — zero-stock Logitech becomes pricing pending

1. Record its current price/rule. With active price **₹550** and effective minimum **10%**, create/approve a PO for **4 units at ₹520**.
2. Receive **TEST-MOUSE-01**, MRP **₹650**, valid future expiry or blank for non-expiring goods.
3. Physical rises by 4. Apply active price: margin is **5.45%**, below 10%. These 4 remain **Pricing pending**, not Blocked/expired. Price does not rise automatically.
4. Cashier cannot sell those pending units. As manager, save **₹580**: margin is **10.34%**, below MRP ₹650. After successful stock pricing validation the 4 become sellable.
5. Returning to ₹550 may save that active price, but the low-margin units must become pending again. A valid MRP is not enough to override the margin policy.
6. Optional exception: a user with **Approve receipt-specific margin exceptions** can use **Allow current margin today** on a LOW_MARGIN receipt. It is specific to the receipt/current price/current minimum and validity period. Missing cost/MRP/price is not fixed by a low-margin exception. A changed price/rule or expired exception requires review again.

### M2 — a genuinely unpriced new product

1. Create or propose/approve **TEST No Price Item**, unique SKU **TEST-NOPRICE-20261210**, in a suitable category. Do not enter purchase cost, MRP or selling price in the catalog form; those fields are managed later. Link an appropriate supplier.
2. Product Details must say **Not priced**. It should not invent ₹45 or copy another product's price.
3. PO **6 units at ₹30**; receive **TEST-NOPRICE-01**, MRP **₹50**, expiry **2027-12-31**, accepted 6.
4. Expected physical **6**, sellable **0**, pricing pending **6**, blocked/unallocated **0**. Applying active price cannot make unpriced stock sellable.
5. Set active price **₹40** with minimum **10%**. Margin **25%** and MRP check pass. Expected sellable **6**, pending **0**; product appears in POS at ₹40.
6. You cannot clear an active price by saving blank/zero. Use a new unpriced product for this test, not a direct database edit.

## 8. Margin hierarchy and numeric validation — run after the main stock tests

**Important current behavior:** every margin-policy save updates a shared validation epoch. It invalidates earlier stock eligibility across the store, even when you edit one product/category rule. No physical quantities or active prices change. Use **Apply active price to stock** for the products you want to sell again. This is not an automatic per-product repricing process. Repeated policy saves can therefore cause wider pending stock and repeated follow-up review work; avoid unnecessary saves during other tests.

Record rules before changing them. Prefer a dedicated test category/subcategory/product. If you use existing Dairy/Milk, the settings are shared by their other products too.

| Case | Inputs | Expected effective rule |
|---|---|---|
| Store inheritance | Store 10; category blank; subcategory blank; product blank | 10%, source Store fallback |
| Category override | Category 12; descendants blank | 12%, source category |
| Subcategory override | Category 12; subcategory 4; product blank | 4%, source subcategory |
| Product exception | Product 6 | 6%, source product; category/subcategory thresholds do not stack |
| Remove product exception | Clear product field and save | Returns to nearest configured parent rule |
| Explicit zero | Product 0 | 0% custom minimum; does not mean inherit |
| Invalid percentage | Negative, 100 or above, non-numeric | Must not save an invalid policy |
| Arrow/wheel entry | Focus numeric margin/price field; step once | Changes by 1; typed decimal values remain supported |

To check the threshold numerically: at price ₹50, cost ₹45, margin is **10%**. Minimum 10 passes; minimum 11 fails; minimum 9 passes after stock review. Margin is `(selling price − purchase cost) ÷ selling price × 100`, using comparable amounts. It is not markup on cost.

Saving a margin policy does not change selling price or automatically fix insufficient margin. “No effective policy” also makes stock pending, but with a configured store fallback you cannot create that situation merely by clearing a product override. Test missing-policy behavior only in an isolated test environment where every applicable level is unset; do not clear your whole store configuration just for that case.

## 9. Expired, damaged and unallocated stock are different

Use a separate test PO, not the earlier exact-total examples:

| Test | Expected result |
|---|---|
| Accept 2 fresh units and 1 past-expiry unit, same valid MRP/cost | Physical +3; past-expiry 1 is Blocked/expired. Fresh 2 can become sellable after valid pricing review |
| Accepted 0, damaged 2 | No accepted-stock credit. Damage is recorded on the receipt; it is not sellable and is not an added expired batch |
| Blank date on a non-expiry-required product | No-expiry group is allowed; price/cost/MRP/margin checks still apply |
| Unit passes MRP but has insufficient margin | Pricing pending, not expired |
| Unit is expired but has perfect margin | Blocked/expired, never sellable just because price is valid |
| Physical quantity has no receipt/batch details | Unallocated stock; setting a selling price alone does not allocate it |

The 23 prepared products should have zero unallocated units unless later actions add unmatched physical quantity. Do not receive the same opening stock again. There is no general opening-stock setup wizard in the current UI; the prepared stock used a separate authorized one-time setup. Do not manufacture missing costs/MRPs through Console to make an item sellable.

## 10. POS deduction, price change during a bill, discounts and returns

- [ ] Use Tea after G3 with 20 sellable units at ₹55. Record its rotation method. FIFO uses older eligible receipts; FEFO uses earlier eligible expiry. For a clear earliest-expiry test, select FEFO in Product Edit and record/restore the original setting.
- [ ] Open the cashier's register session through the existing flow. Sell **3 Tea units** for **₹165**, without discount/override. Physical and sellable fall by 3; no new batch is created. Under FEFO, the earliest June/MRP60 batch falls from 8 to 5. The customer sees one Tea line at ₹55 × 3; internal allocations retain costs/batches.
- [ ] Try more than the available sellable quantity. Do not permit a negative quantity or oversell pending/expired stock. Two cashiers competing for the last units must be rechecked at checkout; one must not silently oversell.
- [ ] Put a product into an unfinished/held bill, then change its active price in another authorized session. Completion must reject a stale expected price or require correcting the line; an old draft is not permission to ignore current price/stock checks.
- [ ] Cashier without discount/price-override permission cannot use those controls. An allowed discount/override still must respect applicable MRP and minimum sale-price protection; owning an override permission is not permission to sell any price.
- [ ] Where returns are allowed, refund one unit against its original bill. Refund uses the original sold amount, not today's active price. A restockable return restores the original allocations. A non-restockable return does not increase sellable stock. Use an actually returnable test product or owner-authorized return; do not expect ordinary staff to return a nonreturnable product.
- [ ] Spark checkout currently supports **8 distinct products per bill**. Test within that limit; split a larger test bill before payment. Multiple batches of one product are still one product line.

## 11. Completion checklist and restore notes

- [ ] Record all created test PO/GRN/bill numbers and any stock consumed. Do not delete those documents to “undo” quantities.
- [ ] Restore test selling prices and margin overrides only to the recorded intended values. Reapply stock pricing where policy/price changes invalidated it.
- [ ] Restore original stock rotation if changed. Remove temporary role assignments using the normal workflow; do not delete real staff records.
- [ ] Verify the protected receipt-cost section is absent for receiver/cashier/stock-only users after a fresh login.
- [ ] Close extra test sessions; keep one normal working app session. Review the next comparable Usage period rather than expecting historical totals to fall.
- [ ] If a check fails, record the role, product, action, expected/actual quantity and displayed error. Do not repeatedly resubmit the same failed action or widen permissions as a workaround.

Expected identity: **Physical = Sellable + Pricing pending + Blocked/expired + Unallocated**, for valid stock records. Receiving changes physical stock; pricing changes eligibility and customer price, not physical quantity. A batch's MRP is a pack attribute; receipt cost is what that delivery cost; active selling price is the product's one current customer price.


## Navigation and layout cleanup checks

- Products has **Manage Pricing** beside Archived Products. Both the Products sidebar entry and Manage Pricing button show the same pricing-pending product count. There is no separate sidebar pricing page.
- Manage Pricing has no three summary cards and no category/subcategory/supplier/quantity dropdowns. Use broad search, the worklist dropdown, issue filter and sorting.
- The topbar alone shows **Items → Products → Manage Pricing → product**. Products and Manage Pricing are clickable ancestors. Other pages keep their original topbar behavior.
- Stock Details is wider on desktop. Batch records are grouped table rows, not collapsed boxes. Invoice numbers and document buttons must stay readable without wrapping IDs into multiple broken lines.
- Stock attention uses a labeled notice and action buttons. It does not show two separate underlined links for the same pending quantity.
- Unallocated quantities and their alerts stay in Stock Overview. They are not a pricing issue filter or part of the Products pricing badge. The existing price-activation safety check still blocks incomplete stock.
