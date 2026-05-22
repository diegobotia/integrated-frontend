import { useRef, useState, useLayoutEffect, useCallback } from "react";

/**
 * Attaches a ref to an element at the top of the row region.
 * Computes how many rows fit between that element and the bottom of the viewport,
 * minus bottomOffsetPx (sticky footer + pagination bar + padding below the table).
 *
 * Uses useLayoutEffect + requestAnimationFrame so measurement happens after the
 * browser has finished layout — avoids stale positions from async React renders.
 */
export function useTablePageSize<T extends HTMLElement = HTMLDivElement>(
  rowHeightPx = 48,
  bottomOffsetPx = 56
) {
  const sentinelRef = useRef<T>(null);
  const [pageSize, setPageSize] = useState(10);

  const calc = useCallback(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const available = window.innerHeight - top - bottomOffsetPx;
    setPageSize(Math.max(2, Math.floor(available / rowHeightPx)));
  }, [rowHeightPx, bottomOffsetPx]);

  // Run after layout + paint to get accurate positions
  useLayoutEffect(() => {
    const r1 = requestAnimationFrame(() => {
      calc();
      // second frame catches async children finishing render
      requestAnimationFrame(calc);
    });
    return () => cancelAnimationFrame(r1);
  }, [calc]);

  // Recalculate on window resize
  useLayoutEffect(() => {
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [calc]);

  // Observe ancestor size changes (filter bar collapsing, sidebar toggling, etc.)
  useLayoutEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => requestAnimationFrame(calc));
    let node: HTMLElement | null = el.parentElement;
    while (node && node !== document.body) {
      observer.observe(node);
      node = node.parentElement;
    }
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, [calc]);

  return { sentinelRef, pageSize };
}
