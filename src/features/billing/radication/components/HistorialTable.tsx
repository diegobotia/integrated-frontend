"use client";

import { useState, useMemo, useCallback } from "react";
import { Card, Button, Table, TableHead, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui";
import { DataTable, DataTableColumn, TableSkeleton } from "@/components/shared";
import { ChevronDown, ChevronRight, Clock, Eye, Package, Download, Loader2 } from "lucide-react";
import { formatFecha, formatCOP } from "@/shared/lib/utils";
import { SortColHistorial, HistorialTableProps, HideableKeyHistorial, LoteHistorial } from "@/features/billing/radication/types/radication.types";
import { SortDir } from "@/shared/types/global.types";
import { SortIcon } from "@/shared/lib/utils/functions";

export function HistorialTable({ lotes, expandedLote, onToggle, onViewDetail, onDownload, downloadingFacturaId, pageSize, visibleCols, isLoading }: HistorialTableProps) {
    const [sortCol, setSortCol] = useState<SortColHistorial | null>(null);
    const [sortDir, setSortDir] = useState<SortDir>("asc");
    const vis = (key: HideableKeyHistorial) => visibleCols.has(key);

    const sortedLotes = useMemo(() => {
        if (!sortCol) return lotes;
        return [...lotes].sort((a, b) => {
            if (sortCol === "montoTotal") {
                const diff = a.montoTotal - b.montoTotal;
                return sortDir === "asc" ? diff : -diff;
            }
            if (sortCol === "facturas") {
                const diff = a.facturas.length - b.facturas.length;
                return sortDir === "asc" ? diff : -diff;
            }
            const cmp = String(a[sortCol]).localeCompare(String(b[sortCol]), undefined, { numeric: true, sensitivity: "base" });
            return sortDir === "asc" ? cmp : -cmp;
        });
    }, [lotes, sortCol, sortDir]);

    const toggleSort = useCallback((col: SortColHistorial) => {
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

    const columns: DataTableColumn<LoteHistorial>[] = [
        {
            key: "expand",
            header: "",
            className: "w-8",
            render: (lote: LoteHistorial) => {
                const handleClick = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    onToggle(lote.id);
                };
                const handleKeyDown = (e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onToggle(lote.id);
                    }
                };
                return (
                    <button
                        aria-label={expandedLote === lote.id ? "Colapsar lote" : "Expandir lote"}
                        aria-expanded={expandedLote === lote.id}
                        tabIndex={0}
                        onClick={handleClick}
                        onKeyDown={handleKeyDown}
                        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    >
                        {expandedLote === lote.id
                            ? <ChevronDown className="h-3.5 w-3.5" />
                            : <ChevronRight className="h-3.5 w-3.5" />}
                    </button>
                );
            },
        },
        {
            key: "id",
            header: (
                <button
                    className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    onClick={useCallback(() => toggleSort("id"), [toggleSort])}
                    aria-label="Ordenar por Lote"
                    aria-sort={sortCol === "id" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                >
                    Lote<SortIcon active={sortCol === "id"} dir={sortDir} />
                </button>
            ),
            render: (lote: LoteHistorial) => (
                <span className="flex items-center gap-1.5 font-mono text-xs font-semibold">
                    <Package className="h-3.5 w-3.5 text-muted-foreground" />
                    {lote.id}
                </span>
            ),
        },
        ...(vis("fecha") ? [{
            key: "fecha",
            header: (
                <button
                    className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    onClick={() => toggleSort("fecha")}
                    aria-label="Ordenar por Fecha de radicación"
                    aria-sort={sortCol === "fecha" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                >
                    Fecha Radicación<SortIcon active={sortCol === "fecha"} dir={sortDir} />
                </button>
            ),
            render: (lote: LoteHistorial) => (
                <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    {formatFecha(lote.fecha)}
                </span>
            ),
        }] : []),
        ...(vis("facturas") ? [{
            key: "facturas",
            header: (
                <button
                    className="text-center text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    onClick={() => toggleSort("facturas")}
                    aria-label="Ordenar por número de facturas"
                    aria-sort={sortCol === "facturas" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                >
                    Facturas<SortIcon active={sortCol === "facturas"} dir={sortDir} />
                </button>
            ),
            render: (lote: LoteHistorial) => <span className="text-center text-xs">{lote.facturas.length}</span>,
        }] : []),
        ...(vis("montoTotal") ? [{
            key: "montoTotal",
            header: (
                <button
                    className="text-right text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    onClick={() => toggleSort("montoTotal")}
                    aria-label="Ordenar por Monto radicado"
                    aria-sort={sortCol === "montoTotal" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                >
                    Monto Radicado<SortIcon active={sortCol === "montoTotal"} dir={sortDir} />
                </button>
            ),
            render: (lote: LoteHistorial) => <span className="text-right font-semibold text-xs">{formatCOP(lote.montoTotal)}</span>,
        }] : []),
    ];

    // Expanded row rendering
    const expandedRow = (lote: LoteHistorial) => (
        <div className="px-0 py-0">
            <div className="bg-card border border-border/40 rounded-lg shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="text-left text-xs">ID Factura</TableHead>
                            <TableHead className="text-left text-xs">Paciente</TableHead>
                            <TableHead className="text-left text-xs">Documento</TableHead>
                            <TableHead className="text-left text-xs">Monto</TableHead>
                            <TableHead className="text-left text-xs">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {lote.facturas.map((f) => {
                            const isDownloading = downloadingFacturaId === f.id;
                            const handleViewDetail = (e: React.MouseEvent) => {
                                e.stopPropagation();
                                onViewDetail(f);
                            };
                            const handleDownload = (e: React.MouseEvent) => {
                                e.stopPropagation();
                                onDownload?.(f);
                            };
                            return (
                                <TableRow key={f.id}>
                                    <TableCell className="text-left font-mono text-xs">{f.id}</TableCell>
                                    <TableCell className="text-left text-xs">{f.paciente}</TableCell>
                                    <TableCell className="text-left text-xs font-mono">{f.documento}</TableCell>
                                    <TableCell className="text-left text-xs">{formatCOP(f.monto)}</TableCell>
                                    <TableCell className="text-left">
                                        <div className="flex items-center gap-1.5">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="gap-1 h-7 px-2.5 text-xs"
                                                onClick={handleViewDetail}
                                            >
                                                <Eye className="h-3 w-3" /> Ver detalles
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="gap-1 h-7 px-2.5 text-xs"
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
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );

    if (isLoading) {
        return (
            <Card className="flex flex-col flex-1 min-h-0 overflow-hidden border-border/40">
                <TableSkeleton rows={pageSize} columns={columns.length} />
            </Card>
        );
    }

    return (
        <Card className="flex flex-col flex-1 min-h-0 overflow-hidden border-border/40">
            <div role="table" aria-label="Historial de lotes radicados" className="w-full">
                <DataTable
                    items={sortedLotes}
                    columns={columns}
                    pageSize={sortedLotes.length}
                    emptyMessage="No hay lotes que coincidan con los filtros."
                    rowKey={(lote) => lote.id}
                    expandedRow={expandedRow}
                    expandedId={expandedLote}
                    onRowClick={(lote) => onToggle(lote.id)}
                />
            </div>
        </Card>
    );
}
