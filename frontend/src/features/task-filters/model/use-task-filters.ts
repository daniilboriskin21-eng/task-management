import * as React from "react";
import { useSearchParams } from "react-router-dom";
import type { TaskPriority, TaskFilters } from "@/entities/task";

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. Считываем текущие фильтры из URL
  const search = searchParams.get("search") || "";
  const priorityParam = searchParams.get("priority");
  const selectedPriorities = React.useMemo<TaskPriority[]>(() => {
    if (!priorityParam) return [];
    return priorityParam.split(",").filter(Boolean) as TaskPriority[];
  }, [priorityParam]);

  // 2. Объект фильтров для передачи в TanStack Query
  const filters = React.useMemo<TaskFilters>(() => {
    return {
      search: search.trim() || undefined,
      priority: selectedPriorities.length > 0 ? selectedPriorities : undefined,
    };
  }, [search, selectedPriorities]);

  // 3. Обновление поисковой строки
  const setSearch = React.useCallback(
    (newSearch: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (newSearch.trim()) {
            next.set("search", newSearch);
          } else {
            next.delete("search");
          }
          return next;
        },
        { replace: true }, // Не плодим историю браузера на каждый символ
      );
    },
    [setSearchParams],
  );

  // 4. Переключение приоритета (множественный выбор)
  const togglePriority = React.useCallback(
    (priority: TaskPriority) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const current =
            next.get("priority")?.split(",").filter(Boolean) || [];

          let updated: string[];
          if (current.includes(priority)) {
            updated = current.filter((p) => p !== priority);
          } else {
            updated = [...current, priority];
          }

          if (updated.length > 0) {
            next.set("priority", updated.join(","));
          } else {
            next.delete("priority");
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // 5. Сброс всех фильтров
  const resetFilters = React.useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("search");
        next.delete("priority");
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const hasActiveFilters = Boolean(search || selectedPriorities.length > 0);

  return {
    search,
    selectedPriorities,
    filters,
    hasActiveFilters,
    setSearch,
    togglePriority,
    resetFilters,
  };
}
