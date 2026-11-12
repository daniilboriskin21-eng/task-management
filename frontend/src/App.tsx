import { Input } from "@/shared/ui/input";
import { Badge } from "@/shared/ui/badge";
import { Skeleton } from "@/shared/ui/skeleton";
import { Search } from "lucide-react";

export function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      {/* 1. Проверка Input */}
      <div className="w-full max-w-sm space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Поиск по доске
        </label>
        <div className="relative">
          <Input
            placeholder="Найти задачу (например: ENG-12)..."
            className="pr-9"
          />
          <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {/* 2. Проверка Badge */}
      <div className="flex items-center gap-2">
        <Badge variant="destructive">Urgent</Badge>
        <Badge variant="default">High</Badge>
        <Badge variant="secondary">Medium</Badge>
        <Badge variant="outline">Low</Badge>
      </div>

      {/* 3. Проверка Skeleton (имитация карточки задачи при загрузке) */}
      <div className="w-full max-w-sm space-y-3 rounded-lg border border-border p-4 bg-card">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

export default App;
