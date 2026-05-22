import { useEffect } from "react";

interface UseDrawerKeyboardNavOptions<T> {
  open: boolean;
  item: T | null;
  allItems?: T[];
  idx: number;
  hasPrev: boolean;
  hasNext: boolean;
  onNavigate?: (item: T) => void;
}

export function useDrawerKeyboardNav<T>({
  open,
  item,
  allItems,
  idx,
  hasPrev,
  hasNext,
  onNavigate,
}: UseDrawerKeyboardNavOptions<T>) {
  useEffect(() => {
    if (!open || !item || !allItems) return;
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft" && hasPrev) onNavigate?.(allItems[idx - 1]);
      else if (e.key === "ArrowRight" && hasNext) onNavigate?.(allItems[idx + 1]);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, item, allItems, idx, hasPrev, hasNext, onNavigate]);
}
