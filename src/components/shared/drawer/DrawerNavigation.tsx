import { cn } from "@/shared/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface DrawerNavigationProps<T> {
  idx: number;
  allItems: T[];
  hasPrev: boolean;
  hasNext: boolean;
  onNavigate?: (item: T) => void;
  className?: string;
}

export function DrawerNavigation<T>({
  idx,
  allItems,
  hasPrev,
  hasNext,
  onNavigate,
  className = "",
}: DrawerNavigationProps<T>) {
  if (!allItems || allItems.length <= 1 || idx < 0) return null;
  return (
    <div className={cn("shrink-0 flex items-center justify-between px-5 py-2 border-b border-border/40 bg-muted/10", className)}>
      <button
        onClick={() => hasPrev && onNavigate?.(allItems[idx - 1])}
        className={cn(
          "flex items-center gap-1 text-xs rounded-md px-2 py-1 transition-colors",
          hasPrev ? "hover:bg-muted text-foreground" : "text-muted-foreground/30 pointer-events-none",
        )}
      >
        <ChevronLeft className="h-3.5 w-3.5" /> Anterior
      </button>
      <span className="text-sm text-muted-foreground tabular-nums select-none">
        {idx + 1} / {allItems.length}
      </span>
      <button
        onClick={() => hasNext && onNavigate?.(allItems[idx + 1])}
        className={cn(
          "flex items-center gap-1 text-xs rounded-md px-2 py-1 transition-colors",
          hasNext ? "hover:bg-muted text-foreground" : "text-muted-foreground/30 pointer-events-none",
        )}
      >
        Siguiente <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
