"use client";

import { useState, useMemo } from "react";
import {
  Search,
  LayoutGrid,
  List,
  ChevronRight,
} from "lucide-react";
import { Badge, Button, Input } from "@/components/ui";
import { ERPGridProps } from "@/features/billing/radication/types/radication.types";
import { cn } from "@/shared/lib/utils";

export function ERPGrid({ erpStats, onSelect }: ERPGridProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState("Todas");

  // Dynamically extract unique entity types
  const availableTypes = useMemo(() => {
    const typesSet = new Set<string>();
    erpStats.forEach(({ erp }) => {
      if (erp.tipo) {
        typesSet.add(erp.tipo);
      }
    });
    return ["Todas", ...Array.from(typesSet)];
  }, [erpStats]);

  // Filter entities based on search query and selected type
  const filteredStats = useMemo(() => {
    return erpStats.filter(({ erp }) => {
      const matchesSearch =
        erp.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        erp.id.includes(searchQuery);

      const matchesType = activeType === "Todas" || erp.tipo === activeType;

      return matchesSearch && matchesType;
    });
  }, [erpStats, searchQuery, activeType]);

  return (
    <div className="flex flex-col gap-4">
      {/* Control Panel: Search, Type Filters, and View Toggle */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between py-1">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar entidad..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8.5 pl-8 text-xs bg-background border-border focus-visible:ring-1 focus-visible:ring-primary/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scrollable container for dynamic type buttons */}
          <div className="flex items-center gap-1 overflow-x-auto py-1">
            {availableTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setActiveType(type)}
                className={cn(
                  "h-7 text-[0.725rem] px-3 rounded-md font-semibold transition-colors",
                  activeType === type
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted bg-transparent"
                )}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-border/60 hidden sm:block mx-1" />

          {/* Grid / List Layout Toggle */}
          <div className="flex items-center rounded-lg border border-border bg-muted p-0.5 ml-auto sm:ml-0">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-6 w-6 rounded-md p-0",
                viewMode === "grid" ? "bg-background shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-6 w-6 rounded-md p-0",
                viewMode === "list" ? "bg-background shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setViewMode("list")}
            >
              <List className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Grid or List Display */}
      {filteredStats.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 rounded-lg border border-dashed border-border bg-muted/20">
          <p className="text-xs font-medium text-muted-foreground">No se encontraron entidades</p>
        </div>
      ) : viewMode === "grid" ? (
        /* MINIMALIST GRID VIEW */
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filteredStats.map(({ erp, count }) => (
            <div
              key={erp.id}
              onClick={() => onSelect(erp)}
              className="group cursor-pointer rounded-lg border border-border bg-card p-3.5 transition-all duration-150 hover:border-primary hover:bg-muted/20"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[0.675rem] font-semibold tracking-wider text-muted-foreground uppercase">
                  {erp.tipo}
                </span>
                <Badge variant="outline" className="h-4.5 text-[0.675rem] px-1.5 font-medium text-muted-foreground bg-muted border-border/80">
                  {count} {count === 1 ? "factura" : "facturas"}
                </Badge>
              </div>
              <div className="mt-3.5 flex items-center justify-between gap-1">
                <div>
                  <h4 className="text-[0.825rem] font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {erp.nombre}
                  </h4>
                  <p className="text-[0.7rem] text-muted-foreground mt-0.5">
                    NIT: {erp.id}
                  </p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-all transform translate-x-1 group-hover:translate-x-0 duration-150 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* MINIMALIST LIST VIEW */
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-[0.7rem] font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-medium">Entidad</th>
                  <th className="py-2.5 px-4 font-medium">NIT</th>
                  <th className="py-2.5 px-4 font-medium">Tipo</th>
                  <th className="py-2.5 px-4 font-medium text-right">Facturas</th>
                  <th className="py-2.5 px-4 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredStats.map(({ erp, count }) => (
                  <tr
                    key={erp.id}
                    onClick={() => onSelect(erp)}
                    className="group cursor-pointer hover:bg-muted/40 transition-colors"
                  >
                    <td className="py-2.5 px-4">
                      <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                        {erp.nombre}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-muted-foreground">
                      {erp.id}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="text-[0.675rem] font-medium text-muted-foreground uppercase tracking-wider">
                        {erp.tipo}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <span className="text-xs font-bold text-foreground">
                        {count}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex justify-end pr-1">
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all transform translate-x-1 group-hover:translate-x-0 duration-150" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
