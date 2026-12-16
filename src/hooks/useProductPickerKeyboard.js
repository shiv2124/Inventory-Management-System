import { useEffect, useRef, useState } from 'react';

// Shared keyboard behavior for the PR and PO catalog pickers.
export function useProductPickerKeyboard(isOpen, setIsOpen, options, onSelect) {
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const listRef = useRef(null);
  const activeIndex = Math.min(highlightedIndex, Math.max(0, options.length - 1));

  useEffect(() => {
    const list = listRef.current;
    const option = list?.children[activeIndex];
    if (isOpen && option) {
      const bounds = list.getBoundingClientRect();
      const item = option.getBoundingClientRect();
      if (item.top < bounds.top) list.scrollTop -= bounds.top - item.top;
      else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom;
    }
  }, [isOpen, activeIndex]);

  function onKeyDown(event) {
    if (event.nativeEvent?.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!isOpen) { setHighlightedIndex(0); setIsOpen(true); }
      else if (options[activeIndex]) onSelect(options[activeIndex]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) { setHighlightedIndex(0); setIsOpen(true); }
      else if (options.length) setHighlightedIndex((activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault(); event.stopPropagation(); setIsOpen(false);
    } else if (event.key === 'Tab') setIsOpen(false);
  }

  return { activeIndex, setHighlightedIndex, listRef, onKeyDown };
}
