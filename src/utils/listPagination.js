const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
function timestamp(value) {
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value?.seconds === 'number') return value.seconds * 1000;
  return Date.parse(value || '') || 0;
}
export function sortList(items, option) {
  if (!option) return [...items];
  const value = item => {
    const raw = typeof option.field === 'function' ? option.field(item) : item[option.field];
    return option.type === 'number' ? Number(raw) || 0 : option.type === 'date' ? timestamp(raw) : String(raw ?? '');
  };
  return [...items].sort((a, b) => {
    const av = value(a), bv = value(b);
    const result = option.type === 'number' || option.type === 'date' ? av - bv : collator.compare(av, bv);
    return (option.direction === 'desc' ? -result : result) || collator.compare(String(a.id || ''), String(b.id || ''));
  });
}
export function pageWindow(items, requestedPage = 1, pageSize = 10) {
  const size = Math.max(1, Math.floor(Number(pageSize) || 10));
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const page = Math.max(1, Math.min(pageCount, Math.floor(Number(requestedPage) || 1)));
  const start = (page - 1) * size;
  return { page, pageCount, pageSize: size, total: items.length, start: items.length ? start + 1 : 0, end: Math.min(start + size, items.length), items: items.slice(start, start + size) };
}
export function pageNumbers(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  const pages = [...new Set([1, count, ...[page - 1, page, page + 1].filter(value => value > 1 && value < count)])].sort((a, b) => a - b);
  return pages.flatMap((value, index) => index && value - pages[index - 1] > 1 ? ['…', value] : [value]);
}
export function scrollListToTop(ref) {
  const element = ref.current;
  if (!element) return;
  element.focus?.({ preventScroll: true });
  const viewport = element.closest?.('.page-viewport');
  if (viewport) {
    const padding = typeof getComputedStyle === 'function' ? parseFloat(getComputedStyle(viewport).paddingTop) || 0 : 0;
    const top = element.getBoundingClientRect && viewport.getBoundingClientRect
      ? element.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop - padding
      : 0;
    viewport.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  }
  else element.scrollIntoView?.({ block: 'start', behavior: 'auto' });
}
