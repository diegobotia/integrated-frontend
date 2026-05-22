"use client";

import { FileText, Send } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { ERPGridProps } from "@/features/billing/radication/types/radication.types";

export function ERPGrid({ erpStats, onSelect }: ERPGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {erpStats.map(({ erp, count }) => (
        <div
          key={erp.id}
          className="group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border border-border/70 bg-card transition-all duration-200 hover:border-primary"
          onClick={() => onSelect(erp)}
        >
          <div className="flex flex-1 flex-col gap-2 px-4 py-3">
            {/* Header row: icon + tipo badge */}
            <div className="flex items-center justify-between">
              <div className="flex justify-center items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-muted/30 text-muted-foreground">
                  <FileText className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-foreground">
                  {erp.nombre}
                </h3>
              </div>
              <Badge variant="outline" className="text-[0.825rem] px-1.5 py-0">
                {erp.tipo}
              </Badge>
            </div>

            {/* Name + count */}
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {count}
                </span>
                <span className="text-[0.825rem] text-muted-foreground">
                  facturas listas
                </span>
              </div>
            </div>

            {/* CTA button */}
            <Button
              className="mt-auto w-full gap-1.5 text-[0.825rem]"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(erp);
              }}
              variant="outline"
              size="sm"
            >
              <Send className="h-3.5 w-3.5" /> Gestionar Radicacion
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
