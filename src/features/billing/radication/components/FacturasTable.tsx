"use client";

import React, { useState, useMemo, useCallback } from "react";
import { Card, Badge, Button, Checkbox } from "@/components/ui";
import { Clock, Eye, Download, Loader2 } from "lucide-react";
import { DataTable, DataTableColumn, TableSkeleton } from "@/components/shared";
import { HideableKeyFacturas, SortColFacturas, FacturasTableProps, FacturaRadicacion } from "@/features/billing/radication/types/radication.types"
import { estadoBadge, rpaEstadoBadge, toFacturaLoteFromRadicacion } from "@/features/billing/radication/utils";
import { formatFecha } from "@/shared/lib/utils";
import { SortDir } from "@/shared/types/global.types"
import { SortIcon } from "@/shared/lib/utils/functions";

export function FacturasTable({
  facturas,
  selectedIds,
  allSelected,
  erpNombre,
  erpId,
  pageSize,
  toggleAll,
  toggleOne,
  onViewDetail,
  onDownload,
  downloadingFacturaId,
  onResetFilters,
  hasActiveFilters,
  visibleCols,
  isLoading,
}: FacturasTableProps) {
  const [sortCol, setSortCol] = useState<SortColFacturas | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const col = (key: HideableKeyFacturas) => visibleCols.has(key);

  const sortedFacturas = useMemo(() => {
    if (!sortCol) return facturas;
    return [...facturas].sort((a, b) => {
      if (sortCol === "fecha") {
        const diff = new Date(a.fecha).getTime() - new Date(b.fecha).getTime();
        return sortDir === "asc" ? diff : -diff;
      }
      const cmp = String(a[sortCol]).localeCompare(String(b[sortCol]), undefined, { numeric: true, sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [facturas, sortCol, sortDir]);

  const toggleSort = useCallback((col: SortColFacturas) => {
    if (sortCol !== col) {
      setSortCol(col);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else if (sortDir === "desc") {
      setSortCol(null);
      setSortDir("asc");
    }
  }, [sortCol, sortDir]);

  // DataTable columns
  const columns: DataTableColumn<FacturaRadicacion>[] = [
    {
      key: "select",
      header: <Checkbox checked={allSelected} onCheckedChange={toggleAll} />,
      className: "w-10",
      render: (f: FacturaRadicacion) => {
        const disabled = f.estadoCufe !== "validado" || f.estadoCuv !== "validado";
        if (disabled) {
          return null;
        }
        const handleCheckedChange = () => { if (!disabled) toggleOne(f.id); };
        const handleClick = (e: React.MouseEvent) => e.stopPropagation();
        return (
          <span title={disabled ? "Solo seleccionable si CUFE y CUV están validados" : undefined}>
            <Checkbox
              checked={selectedIds.has(f.id)}
              onCheckedChange={handleCheckedChange}
              onClick={handleClick}
              disabled={disabled}
              aria-disabled={disabled}
            />
          </span>
        );
      },
    },
    {
      key: "id",
      header: <button className="text-right text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded" onClick={() => toggleSort("id")}>ID Factura<SortIcon active={sortCol === "id"} dir={sortDir} /></button>,
      render: (f: FacturaRadicacion) => <span className="font-mono text-xs">{f.id}</span>,
    },
    {
      key: "paciente",
      header: <button className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded" onClick={() => toggleSort("paciente")}>Paciente<SortIcon active={sortCol === "paciente"} dir={sortDir} /></button>,
      render: (f: FacturaRadicacion) => <span className="text-xs">{f.paciente}</span>,
    },
    ...(col("documento") ? [{
      key: "documento",
      header: <button className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded" onClick={() => toggleSort("documento")}>Documento<SortIcon active={sortCol === "documento"} dir={sortDir} /></button>,
      render: (f: FacturaRadicacion) => <span className="text-xs font-mono">{f.documento}</span>,
    }] : []),
    ...(col("fecha") ? [{
      key: "fecha",
      header: <button className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded" onClick={() => toggleSort("fecha")}>Fecha<SortIcon active={sortCol === "fecha"} dir={sortDir} /></button>,
      render: (f: FacturaRadicacion) => (
        <span className="flex items-center gap-1 text-muted-foreground text-xs">
          <Clock className="h-3 w-3 shrink-0 text-muted-foreground" />{formatFecha(f.fecha)}
        </span>
      ),
    }] : []),
    ...(col("cufe") ? [{
      key: "cufe",
      header: <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">CUFE</span>,
      render: (f: FacturaRadicacion) => {
        const cfBadge = estadoBadge(f.estadoCufe);
        return (
          <Badge variant={cfBadge.variant} className="gap-1 text-[0.625rem] w-[5.625rem] flex justify-center">
            {cfBadge.icon}{cfBadge.label}
          </Badge>
        );
      },
    }] : []),
    ...(col("cuv") ? [{
      key: "cuv",
      header: <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">CUV</span>,
      render: (f: FacturaRadicacion) => {
        const cvBadge = estadoBadge(f.estadoCuv);
        return (
          <Badge variant={cvBadge.variant} className="gap-1 text-[0.625rem] w-[5.625rem] flex justify-center">
            {cvBadge.icon}{cvBadge.label}
          </Badge>
        );
      },
    }] : []),
    {
      key: "rpa",
      header: <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">RPA</span>,
      render: (f: FacturaRadicacion) => {
        if (!f.estadoRpa) {
          return <span className="text-[0.625rem] text-muted-foreground">-</span>;
        }

        const rpaBadge = rpaEstadoBadge(f.estadoRpa);
        return (
          <Badge variant={rpaBadge.variant} className="gap-1 text-[0.625rem] w-[6.25rem] flex justify-center">
            {rpaBadge.icon}{rpaBadge.label}
          </Badge>
        );
      },
    },
    {
      key: "detalle",
      header: (<span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">Detalle</span>),
      render: (f: FacturaRadicacion) => {
        const isDownloading = downloadingFacturaId === f.id;
        const handleViewDetail = (e: React.MouseEvent) => {
          e.stopPropagation();
          onViewDetail(toFacturaLoteFromRadicacion(f, erpNombre, erpId));
        };
        const handleDownload = (e: React.MouseEvent) => {
          e.stopPropagation();
          onDownload?.(f);
        };
        return (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              className="gap-1 h-7 px-2.5 text-[0.625rem]"
              onClick={handleViewDetail}
            >
              <Eye className="h-3 w-3" /> Ver detalles
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1 h-7 px-2.5 text-[0.625rem]"
              disabled={isDownloading}
              onClick={handleDownload}
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" /> Descargando...
                </>
              ) : (
                <>
                  <Download className="h-3 w-3" /> Descargar factura
                </>
              )}
            </Button>
          </div>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <Card className="flex flex-col flex-1 min-h-0 overflow-hidden border-border/40">
        <TableSkeleton rows={pageSize} columns={columns.length} />
      </Card>
    );
  }

  return (
    <Card className="flex flex-col flex-1 min-h-0 overflow-hidden border-border/40">
      <DataTable
        items={sortedFacturas}
        columns={columns}
        pageSize={pageSize}
        emptyMessage={
          hasActiveFilters
            ? "No hay facturas que coincidan con los filtros."
            : "No hay datos en este momento."
        }
        onResetFilters={hasActiveFilters ? onResetFilters : undefined}
        rowKey={(f) => f.id}
        onRowClick={(f) => {
          // Solo permitir selección por fila si CUFE y CUV están validados
          if (f.estadoCufe === "validado" && f.estadoCuv === "validado") {
            toggleOne(f.id);
          }
        }}
      />
    </Card>
  );
}
