import { useState, useEffect } from "react";

export function usePagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [items]);

  const pageCount = Math.ceil(items.length / pageSize);
  const start = page * pageSize;
  const end = Math.min(start + pageSize, items.length);
  const visible = items.slice(start, end);

  return { visible, page, setPage, pageCount, start, end };
}
