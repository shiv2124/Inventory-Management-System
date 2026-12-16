# Shared IMS UI styling

Use the shared components for repeated UI. Keep business data, permission checks, filtering, and action handlers in the feature component. Keep shared appearance in the stylesheets below.

## Where to make changes

| Change | File or component |
| --- | --- |
| Primary color, title size, navigation size, control height, border radius, page gap | `theme.css` |
| Body font and global defaults | `base.css` |
| Buttons, headers, searches, forms, filters, cards, tables and badges | `components.css` |
| Sidebar and dropdown appearance | `navigation.css` |
| Header structure and action placement | `components/patterns/PageHeader.jsx` |
| Search/filter/table container structure | `ListPanel.jsx` and `ListToolbar.jsx` |
| Category, subcategory and brand card structure | `DirectoryGrid.jsx` and `DirectoryCard.jsx` |

`src/index.css` imports Tailwind once, followed by these four stylesheets. `main.jsx` imports only that entry stylesheet.

## Standard list page

All list toolbars and pagination controls share the `--list-*` tokens in `theme.css`. Change `--list-search-width` once to resize every list search; change `--list-select-width` once to resize every filter and sort selector. `--list-control-height`, `--list-control-font-size`, `--list-control-gap`, and `--list-panel-padding` apply across pages. Page arrows and number buttons share that control height; `--list-page-size-width` defines the compact numeric Per page selector everywhere. `ListSelect` owns the shared native-select classes used by FilterSelect, SortSelect and Pagination. Keep widths and heights out of feature pages: wrap controls on narrow screens instead of shrinking one page's controls independently.

For the compact toolbar layout, render SearchInput first, then a `toolbar-controls` wrapper containing `FilterSelect` dropdowns followed by `SortSelect`. This keeps filters beside sorting on the right, with responsive wrapping at narrow widths. Use All as the initial filter and an appropriate A–Z sort as the first sort option. Products retain category and stock-status filters in the same group. The shared `FilterTabs` component remains available for other interfaces, but these list-page status/type filters use dropdowns.

For long tables, filter the complete permitted array first, then pass it to `usePaginatedList` with the shared sort definitions in `src/data/listSortOptions.js`. Render `list.items`, put `<SortSelect list={list} />` in `ListToolbar`, and `<Pagination list={list} label="products" />` after `TableScroll` inside `ListPanel`. Use a callback ref (`ref={node => list.attachTop(node)}`) and `tabIndex={-1}` on the page/list container to restore focus and scroll position when a page changes. Include every search/filter/view value in `resetKey`. All footer, number-button, disabled-arrow and sort-selector appearance is centralized in `components.css`; paging boundaries, resets and scrolling live in the shared hook/utilities. Default page size is 10, with 8/25/50 available.

```jsx
import Button from '../ui/Button';
import SearchInput from '../ui/SearchInput';
import FilterSelect from '../ui/FilterSelect';
import Pagination, { SortSelect } from '../ui/Pagination';
import Table, { TableScroll } from '../ui/Table';
import PageHeader from '../patterns/PageHeader';
import ListPanel from '../patterns/ListPanel';
import ListToolbar from '../patterns/ListToolbar';

<div className="page">
  <PageHeader
    title="Purchase Orders"
    subtitle="Review and manage supplier orders."
    actions={canCreate && <Button onClick={openCreate}>+ New Purchase Order</Button>}
  />
  <ListPanel>
    <ListToolbar>
      <SearchInput label="Search purchase orders" value={query} onChange={handleSearch} />
      <div className="toolbar-controls">
        <FilterSelect label="Order status" options={statuses} value={status} onChange={setStatus} />
        <SortSelect list={list} />
      </div>
    </ListToolbar>
    <TableScroll>
      <Table>{/* Page-specific thead, tbody and cells */}</Table>
    </TableScroll>
    <Pagination list={list} label="purchase orders" />
  </ListPanel>
</div>
```

SearchInput forwards standard input props. Its `className` styles the wrapper; `inputClassName` styles the input. Supply `onClear` for an optional clear button. Filter options use `{ value, label, activeClassName?, disabled? }`. Filters are buttons in an accessible group, not navigation tabs.

## Shared defaults with local exceptions

Use a variant for a recurring semantic distinction. Button variants are `primary`, `secondary`, `edit`, `danger`, and `ghost`; `size="small"` provides the smaller action size. Badge tones are `neutral`, `info`, `success`, `warning`, `danger`, and `accent`.

```jsx
// Common appearance, one local layout difference.
<Button className="ml-auto min-w-36" onClick={save}>Save</Button>

// Common control with a contextual color exception.
<Button className="bg-emerald-600 hover:bg-emerald-700" onClick={verify}>
  Verify receipt
</Button>

// Submit behavior must be explicit: Button defaults to type="button".
<Button type="submit" disabled={saving}>Save settings</Button>

<Input type="number" className="text-right" min={0} value={quantity} onChange={changeQuantity} />
<Input as="textarea" rows={3} value={address} onChange={changeAddress} />
<Badge tone="warning" className="whitespace-nowrap">Awaiting approval</Badge>
```

Shared style rules live in Tailwind's components layer. Local utility classes are in the higher utilities layer, so an explicit local utility can override a shared default. `style={{ ... }}` is also forwarded and is suitable for genuinely dynamic values such as measured dimensions. Static spacing/color differences should normally use `className`.

For the same visual exception on several screens, add a named variant or shared class rather than repeating the exception. Do not add page-level title sizes unless that particular header intentionally differs; normal titles use `--page-title-size` globally.

## Directory cards and dropdowns

All single-choice dropdowns use the shared `ui/Select.jsx` adapter or `common/CustomSelect.jsx`. Do not add native `<select>` menus: their open popup is browser-controlled and cannot match the shared option styling. `Select` accepts the existing controlled `value`, `onChange(event)`, `<option>` children and focus refs; its menu uses the same `dropdown-menu` and `dropdown-option` classes as Assign Role. ListSelect adds only the centralized list dimensions. Form controls can keep parent-specific widths or semantic colors. Floating menus match the trigger width, stay within the viewport and render above overflow-clipped panels. Inline searchable/multi-select menus retain their existing form layout. Supplier brand/category menus retain their four-row limit and stay open for repeated Enter selections; Tab advances Brands → Categories → Save.

Use DirectoryGrid and DirectoryCard for category/subcategory/brand collections. Keep names, counts, parent information and permission-gated edit/delete buttons in the page. `directory-title` centralizes their typography. Local grid classes can change a particular directory's column count without copying card styles.

Continue using `components/common/CustomSelect.jsx` for specialized searchable form dropdowns. It owns Enter/arrow/Escape selection and ref-based focus/open methods. Other form selects use `ui/Select.jsx`; list toolbar/footer selects use `ListSelect`. Account/quick-create menus use `menu-panel` and `menu-item`, with the same theme colors and shared hover styling.

## Change validation

Run `npm run build` after shared changes and follow `IMS_Pricing_Batch_Permissions_Test_Guide.md` for manual UI checks. Verify affected screens at desktop and narrow widths. Keep permission guards around actions during every styling migration. Maintained automated regression tests remain in tests/, functions/ and relevant source utility folders; temporary browser fixtures were removed.

## Popup consistency

Use `ModalPortal` with an `onClose` callback for every popup, including confirmation dialogs. It locks background scrolling and interaction, keeps only the deepest dialog active, and dismisses only the clicked backdrop layer. Keep scrolling inside the dialog body, never on its full-screen backdrop. Use `ModalCloseButton` for the single top-right cross; its square hover/focus appearance is shared in components.css. Do not add a second Close or Cancel button in the footer. Keep submit, print, approval and other business actions in the footer.

## Outline icons

Use `components/ui/Icon.jsx` for application symbols: `<Icon name="package" />`. This is a local outline SVG family, not emoji text or remotely loaded images. Navigation metadata stores semantic icon names and renders them through Icon. The `.icon` rule in components.css controls `--icon-size` and `--icon-stroke-width`; icons inherit `currentColor` so selected/hovered labels and their icons share color. Keep visible text for navigation and primary actions. Icon-only buttons need an accessible label and a tooltip. The shop logo remains its separate `public/ims-icon.svg` brand asset.

## Numeric inputs

Use `ui/NumberInput.jsx` for prices and quantities; Input also delegates type=number to it. It uses native spinner arrows, shared form-input/number-input styling, non-negative digit validation and linked inline errors. Whole counts use step=1; money uses step=0.01; fractional stock units retain their explicit precision. Customize only layout with inline style, for example `style={{ width: "6rem" }}`. Keep mobile numbers/barcodes as text or telephone fields to preserve leading zeros. Catalog price relationships are centralized in utils/productPricing.js.

PageHeader owns the title/subtitle/actions layout for every page view. Keep actions in the existing actions prop: zero visible actions produce no action group, one action aligns right, and multiple actions share --page-action-gap. Do not recolor secondary actions just to match primary ones. Product catalog details show product identity, pricing and policies; balances, stock status and reorder figures belong to stock-mode details.


## Repeated row and popup actions

Use the shared Button for row and details actions: edit for editing, danger for Delete/Reject, ghost for Archive/Restore, secondary for Voucher/Print/review, success for final approval/verification, and destructive for confirmed permanent deletion or confirmed rejection. Creation and submission use primary. Use size="small" in compact rows and size="icon" for icon-only Edit/Delete, with an accessible label and tooltip. Preserve descriptive footer labels and existing permission checks. Staff and supplier Activate/Deactivate remain the shared ActivationButton. Status badges in details use StatusBadge from ui/Badge; table badges use the same badge tones. Navigation, filter tabs, stock Add/Deduct selectors and message-dismiss controls remain separate interaction patterns.
