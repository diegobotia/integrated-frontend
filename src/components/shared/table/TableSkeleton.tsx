import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function TableSkeleton({ rows = 8, columns = 6, className }: TableSkeletonProps) {
  return (
    <div className={cn("w-full", className)}>
      {/* Header row */}
      <div className="flex gap-3 px-4 py-2.5 border-b border-border/50 bg-background">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-2.5 rounded"
            style={{ flex: i === 0 ? "0 0 64px" : i === columns - 1 ? "0 0 80px" : "1" }}
          />
        ))}
      </div>
      {/* Data rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-3 px-4 py-3.5 border-b border-border/30 last:border-0 items-center"
        >
          {Array.from({ length: columns }).map((_, colIdx) => (
            <Skeleton
              key={colIdx}
              className={cn(
                "rounded",
                colIdx === 0 ? "h-4" : "h-3",
                rowIdx % 3 === 0 && colIdx === 0 && "w-28",
              )}
              style={{
                flex: colIdx === 0 ? "0 0 96px" : colIdx === columns - 1 ? "0 0 80px" : "1",
                animationDelay: `${(rowIdx * columns + colIdx) * 25}ms`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
