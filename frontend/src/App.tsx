import { AppShell } from "@/features/app-shell";
import { Badge } from "@/shared/ui/badge";
import { Skeleton } from "@/shared/ui/skeleton";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { CheckCircle2, Clock } from "lucide-react";

export function App() {
  return (
    <TooltipProvider delayDuration={100}>
      <AppShell>
        <div className="space-y-6 max-w-6xl">
          {/* Заголовок вида доски */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Sprint 1: Инфраструктура & App Shell
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Каркас приложения Linear/Trello, дизайн-система и адаптивный
                сайдбар.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="default" className="gap-1">
                <CheckCircle2 className="h-3 w-3" /> F1: Завершается
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Clock className="h-3 w-3" /> F2: Впереди
              </Badge>
            </div>
          </div>

          {/* Имитация Канбан-колонок */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Колонка 1: To Do */}
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="font-semibold text-sm">To Do</span>
                <Badge variant="outline">3</Badge>
              </div>
              <div className="space-y-3">
                <div className="rounded-md border border-border bg-card p-3 shadow-sm hover:border-primary/50 transition-colors">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>TASK-101</span>
                    <Badge
                      variant="destructive"
                      className="text-[10px] px-1.5 py-0"
                    >
                      Urgent
                    </Badge>
                  </div>
                  <h4 className="font-medium text-sm mt-2">
                    Спроектировать сетевой клиент (Fetch/Ky)
                  </h4>
                </div>
                <div className="rounded-md border border-border bg-card p-3 shadow-sm hover:border-primary/50 transition-colors">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>TASK-102</span>
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 py-0"
                    >
                      Medium
                    </Badge>
                  </div>
                  <h4 className="font-medium text-sm mt-2">
                    Страницы входа и регистрации (Zod + HookForm)
                  </h4>
                </div>
              </div>
            </div>

            {/* Колонка 2: In Progress */}
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="font-semibold text-sm">In Progress</span>
                <Badge variant="outline">1</Badge>
              </div>
              <div className="rounded-md border border-primary/40 bg-card p-3 shadow-sm">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>TASK-99</span>
                  <Badge variant="default" className="text-[10px] px-1.5 py-0">
                    High
                  </Badge>
                </div>
                <h4 className="font-medium text-sm mt-2">
                  Сборка каркаса App Shell и адаптивного сайдбара
                </h4>
              </div>
            </div>

            {/* Колонка 3: Skeleton Loader */}
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="font-semibold text-sm">Done</span>
                <Badge variant="outline">Загрузка...</Badge>
              </div>
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </TooltipProvider>
  );
}

export default App;
