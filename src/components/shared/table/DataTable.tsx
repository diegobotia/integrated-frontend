import { Fragment } from "react";
import { usePagination } from "@/shared/hooks/usePagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../ui/pagination";
import { Button } from "../../ui/button";
import { DataTableProps } from "@/components/shared/table/DataTable.types";
import { cn } from "@/shared/lib/utils";

/**
 * Generic paginated table component.  Handles pagination controls and empty state.
 *
 * The caller is responsible for providing the columns configuration as well as
 * any additional UI such as modals or action handlers.
 */
export function DataTable<T extends object>({
  items,
  columns,
  pageSize = 20,
  emptyMessage = "No se encontraron registros",
  onResetFilters,
  rowKey,
  expandedRow,
  expandedId,
  onRowClick,
  serverPage,
  serverPageCount,
  onServerPageChange,
}: DataTableProps<T>) {
  const { page: localPage, setPage: setLocalPage, pageCount: localPageCount, visible: localVisible } = usePagination(items, pageSize);

  const isServerPaginated = serverPage !== undefined && serverPageCount !== undefined && onServerPageChange !== undefined;

  const page = isServerPaginated ? serverPage : localPage;
  const setPage = isServerPaginated ? onServerPageChange : setLocalPage;
  const pageCount = isServerPaginated ? serverPageCount : localPageCount;
  const visible = isServerPaginated ? items : localVisible;
  const isCheckableTable = columns.some((col: any) => {
    const key = String(col?.key ?? "").toLowerCase();
    return key === "select" || key === "selection" || key === "checkbox" || key === "check";
  });
  const isExpandableTable = Boolean(expandedRow);
  const showPointerCursor = Boolean(onRowClick) || isCheckableTable || isExpandableTable;

  return (
    <div className="flex flex-col h-full min-h-0 w-full">
      <div className="flex-1 min-h-0 rounded-lg overflow-auto" role="region" aria-label="Tabla de datos" tabIndex={-1}>
        <Table role="table" aria-label="Tabla de datos">
          <TableHeader>
            <TableRow className="bg-muted/50" role="row">
              {columns.map((col: any, idx: number) => (
                <TableHead
                  key={idx}
                  className={cn("text-left", col.className)}
                  role="columnheader"
                  aria-sort={col.sortable ? (col.onSort ? "none" : undefined) : undefined}
                  onClick={col.onSort}
                  style={col.onSort ? { cursor: "pointer" } : undefined}
                >
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody role="rowgroup">
            {visible.length > 0 ? (
              visible.map((item) => {
                const expanded = expandedId && rowKey && rowKey(item) === expandedId;
                return (
                  <Fragment key={rowKey ? rowKey(item) : JSON.stringify(item)}>
                    <>
                      <TableRow
                        className={cn(
                          "hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                          showPointerCursor && "cursor-pointer"
                        )}
                        role="row"
                        tabIndex={onRowClick ? 0 : undefined}
                        aria-expanded={expanded ? "true" : "false"}
                        aria-controls={expanded ? `detail-${rowKey ? rowKey(item) : ""}` : undefined}
                        onClick={onRowClick ? () => onRowClick(item) : undefined}
                        onKeyDown={onRowClick ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onRowClick(item);
                          }
                        } : undefined}
                      >
                        {columns.map((col: any, idx: number) => (
                          <TableCell key={idx} className={cn("text-left", col.className)} role="cell">
                            {col.render(item)}
                          </TableCell>
                        ))}
                      </TableRow>
                      {expanded && expandedRow && (
                        <TableRow id={`detail-${rowKey ? rowKey(item) : ""}`} role="row">
                          <TableCell colSpan={columns.length} role="cell">{expandedRow(item)}</TableCell>
                        </TableRow>
                      )}
                    </>
                  </Fragment>
                );
              })
            ) : (
              <TableRow role="row">
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground" role="cell">
                  <div className="flex flex-col items-center gap-2" aria-live="polite">
                    <span>{emptyMessage}</span>
                    {onResetFilters && (
                      <Button variant="link" size="sm" className="mt-2" onClick={onResetFilters}>
                        Restablecer filtros
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {pageCount > 1 && (
        <div className="py-2 relative bg-background flex items-center justify-between">
          <span className="text-xs absolute left-5 text-muted-foreground w-24">Página {page + 1} / {pageCount}</span>
          <Pagination>
            <PaginationPrevious
              aria-disabled={page === 0}
              disabled={page === 0}
              onClick={page === 0 ? undefined : () => setPage(page - 1)}
            />
            <PaginationContent>
              {Array.from({ length: pageCount }).map((_, idx) => (
                <PaginationItem key={idx}>
                  <PaginationLink
                    isActive={idx === page}
                    disabled={idx === page}
                    onClick={() => setPage(idx)}
                  >
                    {idx + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
            </PaginationContent>
            <PaginationNext
              aria-disabled={page >= pageCount - 1}
              disabled={page >= pageCount - 1}
              onClick={page >= pageCount - 1 ? undefined : () => setPage(page + 1)}
            />
          </Pagination>
        </div>
      )}
    </div>
  );
}
