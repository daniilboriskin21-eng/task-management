import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage, RegisterPage, ProtectedRoute } from "@/features/auth";
import { AppShell } from "@/features/app-shell";
import { Badge } from "@/shared/ui/badge";
import { Skeleton } from "@/shared/ui/skeleton";
import { CheckCircle2, Clock } from "lucide-react";

export const router = createBrowserRouter([
  // Публичные маршруты
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },

  // Защищенные маршруты (требуют сессии)
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: (
          <AppShell>
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">
                    Sprint 1: Инфраструктура & Сеть
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Канбан-доска, сессия через HttpOnly Cookie и маршрутизация.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" /> F1 & F2: Завершены
                  </Badge>
                  <Badge variant="secondary" className="gap-1">
                    <Clock className="h-3 w-3" /> F3: Канбан-доска впереди
                  </Badge>
                </div>
              </div>

              {/* Заглушка доски */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4">
                  <span className="font-semibold text-sm">To Do</span>
                  <Skeleton className="h-20 w-full" />
                </div>
                <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4">
                  <span className="font-semibold text-sm">In Progress</span>
                  <Skeleton className="h-20 w-full" />
                </div>
                <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4">
                  <span className="font-semibold text-sm">Done</span>
                  <Skeleton className="h-20 w-full" />
                </div>
              </div>
            </div>
          </AppShell>
        ),
      },
    ],
  },

  // Неизвестные пути
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
