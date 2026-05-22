import { ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { SortDir } from "@/shared/types/global.types";

export function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronsUpDown className="h-3 w-3 ml-1 text-muted-foreground/40 shrink-0" />;
  return dir === "asc"
    ? <ArrowUp className="h-3 w-3 ml-1 text-primary shrink-0" />
    : <ArrowDown className="h-3 w-3 ml-1 text-primary shrink-0" />;
}