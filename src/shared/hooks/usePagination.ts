import { useState, useEffect } from "react";

export function usePagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [items, pageSize]);

  const pageCount = Math.ceil(items.length / pageSize);
  const startIdx = page * pageSize;
  const endIdx = Math.min(startIdx + pageSize, items.length);
  const visible = items.slice(startIdx, endIdx);

  return {
    page,
    setPage,
    pageCount,
    startIdx,
    endIdx,
    visible,
  };
}
