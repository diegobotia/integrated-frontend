import { X } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export interface FilterChip {
  label: string;
  onRemove: () => void;
}

interface FilterChipsProps {
  chips: FilterChip[];
  hasFilters: boolean;
  onClear?: () => void;
}

export function FilterChips({ chips, hasFilters, onClear }: FilterChipsProps) {
  if (!hasFilters && chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-2 justify-between">
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <span
            key={chip.label}
            className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded-md border border-input bg-muted text-sm text-muted-foreground"
          >
            {chip.label}
            <button
              onClick={chip.onRemove}
              className="flex items-center justify-center rounded hover:bg-foreground/10 transition-colors p-0.5"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </span>
        ))}
      </div>
      {onClear && (
        <button
          onClick={onClear}
          disabled={!hasFilters}
          className={cn(
            "h-9 px-3 flex items-center gap-1.5 rounded-md border border-input bg-background text-xs transition-colors",
            hasFilters
              ? "text-muted-foreground hover:border-primary hover:text-foreground"
              : "opacity-50 cursor-not-allowed"
          )}
        >
          <X className="h-3 w-3" /> Limpiar
        </button>
      )}
    </div>
  );
}
