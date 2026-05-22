"use client";

import React from "react";
import { SharedDrawer } from "@/components/shared/drawer/SharedDrawer";
import { Badge } from "@/components/ui/badge";

import { FacturaDetailDrawerProps } from "@/features/billing/radication/types/radication.types";
import { FacturaDetailContent } from "@/features/billing/radication/components/FacturaDetailContent";

export function FacturaDetailDrawer({ factura, onClose }: FacturaDetailDrawerProps) {
  const [open, setOpen] = React.useState(!!factura);
  React.useEffect(() => {
    if (factura) setOpen(true);
  }, [factura]);
  if (!factura && !open) return null;
  if (!factura) return null;
  return (
    <SharedDrawer
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          setTimeout(() => {
            onClose();
          }, 300);
        }
      }}
      headerProps={{
        label: "Detalle de factura",
        entityId: factura?.id,
        badge: (
          <Badge variant="outline" className="gap-1.5 text-[0.625rem] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border-emerald-500/40">
            {/* Icono y texto de estado */}
            Radicada
          </Badge>
        ),
      }}
      contentClassName="w-full sm:max-w-md flex flex-col p-0 gap-0 pt-4"
      headerClassName="shrink-0 px-5 pt-5 pb-0"
    >
      {factura && <FacturaDetailContent factura={factura} />}
    </SharedDrawer>
  );
}
