export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  render: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
  onSort?: () => void;
}

export interface DataTableProps<T> {
  items: T[];
  pageSize?: number;
  emptyMessage?: string;
  onResetFilters?: () => void;
  rowKey?: (item: T) => string;
  columns: DataTableColumn<T>[];
  expandedRow?: (row: T) => React.ReactNode;
  expandedId?: string | null;
  onRowClick?: (row: T) => void;
  serverPage?: number;
  serverPageCount?: number;
  onServerPageChange?: (page: number) => void;
}
