"use client";

import { useMemo, useState } from "react";
import { MedicalAttention } from "@/features/billing/medical-accounts/types/attentions.types";
import { HIDEABLE_COLS } from "@/features/billing/medical-accounts/utils/constants";
import { AttentionsFiltersBar } from "@/features/billing/medical-accounts/components/AttentionsFiltersBar";
import { AttentionsTable } from "@/features/billing/medical-accounts/components/AttentionsTable";
import type { HideableKey, TipoCedulaFilter } from "@/features/billing/medical-accounts/types/attentions.types";

interface MedicalAttentionsClassicViewProps {
  attentions: (MedicalAttention & { numeroFactura?: string })[];
  isLoading?: boolean;
  onBilled?: (attentionId: string, numeroFactura: string) => void;
  onRefresh?: () => void | Promise<void>;
  page?: number;
  pageCount?: number;
  onPageChange?: (page: number) => void;
}

function normalizeDoc(doc: string) {
  return doc.replace(/\s+/g, "").toUpperCase();
}

export function MedicalAttentionsClassicView({
  attentions,
  isLoading,
  onBilled,
  onRefresh,
  page,
  pageCount,
  onPageChange,
}: MedicalAttentionsClassicViewProps) {
  const [cedula, setCedula] = useState("");
  const [entidad, setEntidad] = useState("all");
  const [tipoCedula, setTipoCedula] = useState<TipoCedulaFilter>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [pageSize] = useState(10);

  const [visibleCols] = useState<Set<HideableKey>>(
    () => new Set(HIDEABLE_COLS.map((c) => c.key as HideableKey))
  );

  const entidadOptions = useMemo(
    () => Array.from(new Set(attentions.map((a) => a.entidadName))).sort(),
    [attentions]
  );

  const filteredAttentions = useMemo(() => {
    return attentions.filter((att) => {
      if (entidad !== "all" && att.entidadName !== entidad) return false;

      if (tipoCedula !== "all") {
        const patientDoc = normalizeDoc(att.patientId);
        if (!patientDoc.startsWith(`${tipoCedula}-`) && !patientDoc.startsWith(tipoCedula)) return false;
      }

      if (cedula) {
        const query = normalizeDoc(cedula).replace(/^[A-Z]+-?/, "");
        const patientDoc = normalizeDoc(att.patientId).replace(/^[A-Z]+-?/, "");
        if (!patientDoc.includes(query)) return false;
      }

      if (dateFrom) {
        const from = new Date(dateFrom);
        from.setHours(0, 0, 0, 0);
        if (new Date(att.date) < from) return false;
      }

      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (new Date(att.date) > to) return false;
      }

      return true;
    });
  }, [attentions, entidad, tipoCedula, cedula, dateFrom, dateTo]);

  const handleClear = () => {
    setCedula("");
    setEntidad("all");
    setTipoCedula("all");
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="rounded-xl border border-border/40 bg-card p-2 shadow-sm">
        <AttentionsFiltersBar
          entidad={entidad}
          onEntidadChange={setEntidad}
          cedula={cedula}
          onCedulaChange={setCedula}
          filterTipoCedula={tipoCedula}
          onTipoCedulaChange={setTipoCedula}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
          entidadOptions={entidadOptions}
          onRefresh={async () => {
            await onRefresh?.();
          }}
          onLimpiar={handleClear}
        />
      </div>

      <AttentionsTable
        attentions={filteredAttentions}
        pageSize={pageSize}
        onRefresh={async () => {
          await onRefresh?.();
        }}
        isLoading={isLoading}
        visibleCols={visibleCols}
        onBilled={onBilled}
        serverPage={page}
        serverPageCount={pageCount}
        onServerPageChange={onPageChange}
      />
    </div>
  );
}
