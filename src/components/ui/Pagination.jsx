import { pageNumbers } from '../../utils/listPagination';
import ListSelect from './ListSelect';

export function SortSelect({ list, label = 'Sort by', menuClassName = '' }) {
  return <label className="list-sort"><span>{label}</span><ListSelect menuClassName={menuClassName} value={list.sort} onChange={event => list.setSort(event.target.value)}>
    {list.sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
  </ListSelect></label>;
}

export default function Pagination({ list, label = 'records', pageSizes = [8, 10, 25, 50] }) {
  return <div className="pagination-footer">
    <span className="pagination-summary" aria-live="polite">Showing {list.start}–{list.end} of {list.total} {label}</span>
    <div className="pagination-controls">
      <label className="list-sort"><span>Per page</span><ListSelect className="list-select-numeric" aria-label={`${label} per page`} value={list.pageSize} onChange={event => list.setPageSize(event.target.value)}>
        {pageSizes.map(size => <option key={size} value={size}>{size}</option>)}
      </ListSelect></label>
      <span className="pagination-summary">Page {list.page} of {list.pageCount}</span>
      <nav className="pagination-pages" aria-label={`${label} pagination`}>
        <button type="button" className="pagination-button" aria-label="Previous page" disabled={list.page <= 1} onClick={() => list.setPage(list.page - 1)}>‹</button>
        {pageNumbers(list.page, list.pageCount).map((page, index) => page === '…'
          ? <span key={`gap-${index}`} className="pagination-gap" aria-hidden="true">…</span>
          : <button key={page} type="button" className="pagination-button" aria-label={`Page ${page}`} aria-current={page === list.page ? 'page' : undefined} onClick={() => list.setPage(page)}>{page}</button>)}
        <button type="button" className="pagination-button" aria-label="Next page" disabled={list.page >= list.pageCount} onClick={() => list.setPage(list.page + 1)}>›</button>
      </nav>
    </div>
  </div>;
}
