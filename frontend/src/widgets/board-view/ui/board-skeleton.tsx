import { Skeleton } from "@/shared/ui/skeleton";

export function BoardSkeleton() {
  return (
    <div className="flex items-start gap-5 overflow-hidden pb-4 pt-1">
      {[1, 2, 3].map((colIndex) => (
        <div
          key={colIndex}
          className="flex flex-col w-80 shrink-0 rounded-xl border border-border bg-card/40 p-3 space-y-3"
        >
          {/* Шапка колонки */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-6 rounded-full" />
          </div>

          {/* Карточки-заглушки */}
          <div className="space-y-2.5">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
