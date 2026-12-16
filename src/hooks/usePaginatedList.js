import { useCallback, useRef, useState } from 'react';
import { pageWindow, scrollListToTop, sortList } from '../utils/listPagination';

export default function usePaginatedList(items, { resetKey = '', sortOptions, defaultSort = sortOptions[0].value, defaultPageSize = 10 }) {
  const topRef = useRef(null);
  const attachTop = useCallback(node => { topRef.current = node; }, []);
  const [state, setState] = useState({ resetKey, page: 1, pageSize: defaultPageSize, sort: defaultSort });
  const sort = sortOptions.find(option => option.value === state.sort) || sortOptions[0];
  const result = pageWindow(sortList(items, sort), state.resetKey === resetKey ? state.page : 1, state.pageSize);
  // Reset immediately when criteria change, and clamp after deletion/live updates.
  if (state.resetKey !== resetKey || result.page !== state.page) setState({ ...state, resetKey, page: result.page });
  function change(patch) {
    setState(previous => ({ ...previous, resetKey, ...patch }));
    const scroll = () => scrollListToTop(topRef);
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(scroll);
    else scroll();
  }
  return { ...result, attachTop, sort: sort.value, sortOptions,
    setPage: page => change({ page: Math.max(1, Math.min(result.pageCount, page)) }),
    setPageSize: pageSize => change({ pageSize: Number(pageSize), page: 1 }),
    setSort: value => change({ sort: value, page: 1 }),
  };
}
