import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage, RegisterPage, ProtectedRoute } from "@/features/auth";
import { AppShell } from "@/features/app-shell";
import { Badge } from "@/shared/ui/badge";
import { CheckCircle2, Clock } from "lucide-react";
import { BoardView } from "@/widgets/board-view";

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

              {/* Виджет доски со скелетонами и группировкой по Lexorank */}
              <BoardView boardId="board-1" projectKey="ENG" />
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
