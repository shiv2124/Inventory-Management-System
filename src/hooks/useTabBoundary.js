import { useEffect } from 'react';

const SELECTOR = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex], [contenteditable="true"]';

export function websiteTabStops(body) {
  return [...body.querySelectorAll(SELECTOR)].filter(element => {
    if (element.tabIndex < 0 || element.matches(':disabled') || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse' && element.getClientRects().length > 0;
  });
}

/** Only wrap at the document edges; preserve normal focus order and other keys. */
export function handleWebsiteTab(event) {
  if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || event.isComposing) return;
  const controls = websiteTabStops(document.body);
  if (!controls.length) { event.preventDefault(); return; }
  const first = controls[0], last = controls[controls.length - 1];
  const active = document.activeElement;
  if (!controls.includes(active)) {
    // A page can programmatically focus a heading/container with tabindex=-1.
    // Preserve native traversal from that position when another control follows.
    if (active && active !== document.body && active !== document.documentElement && active.isConnected) {
      const direction = event.shiftKey ? 2 : 4; // DOCUMENT_POSITION_PRECEDING / FOLLOWING
      if (controls.some(element => active.compareDocumentPosition(element) & direction)) return;
    }
    event.preventDefault(); (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && active === first) {
    event.preventDefault(); last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault(); first.focus();
  }
}

export default function useTabBoundary() {
  useEffect(() => {
    window.addEventListener('keydown', handleWebsiteTab);
    return () => window.removeEventListener('keydown', handleWebsiteTab);
  }, []);
}
