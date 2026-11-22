import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage, RegisterPage, ProtectedRoute } from "@/features/auth";
import { AppShell } from "@/features/app-shell";
import { Badge } from "@/shared/ui/badge";
import { CheckCircle2, Clock } from "lucide-react";
import { BoardColumn } from "@/entities/board";
import { TaskCard } from "@/entities/task";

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

              {/* Горизонтальный скролл с колонками */}
              <div className="flex items-start gap-5 overflow-x-auto pb-4 pt-1">
                {/* 1. Колонка To Do */}
                <BoardColumn
                  column={{
                    id: "col-1",
                    boardId: "board-1",
                    name: "К выполнению",
                    position: "0|hzzzzz:",
                    createdAt: new Date().toISOString(),
                  }}
                  count={2}
                >
                  <TaskCard
                    task={{
                      id: "t-1",
                      projectId: "p-1",
                      columnId: "col-1",
                      number: 101,
                      title:
                        "Реализовать вычисление рангов Lexorank на клиенте",
                      description:
                        "Алгоритм генерации строкового индекса между соседними карточками",
                      priority: "urgent",
                      position: "0|hzzzzz:",
                      dueDate: new Date(Date.now() - 86400000).toISOString(), // Вчера (просрочено!)
                      assigneeId: "u-1",
                      creatorId: "u-1",
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    }}
                  />
                  <TaskCard
                    task={{
                      id: "t-2",
                      projectId: "p-1",
                      columnId: "col-1",
                      number: 102,
                      title: "Подключить сенсоры Pragmatic Drag and Drop",
                      description: "Настроить drop-индикаторы между карточками",
                      priority: "medium",
                      position: "0|i00002:",
                      dueDate: new Date(
                        Date.now() + 86400000 * 3,
                      ).toISOString(), // Через 3 дня
                      assigneeId: null,
                      creatorId: "u-1",
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    }}
                  />
                </BoardColumn>

                {/* 2. Колонка In Progress */}
                <BoardColumn
                  column={{
                    id: "col-2",
                    boardId: "board-1",
                    name: "В процессе",
                    position: "0|i00000:",
                    createdAt: new Date().toISOString(),
                  }}
                  count={1}
                >
                  <TaskCard
                    task={{
                      id: "t-3",
                      projectId: "p-1",
                      columnId: "col-2",
                      number: 99,
                      title:
                        "Верстка компонентов TaskCard и BoardColumn в стиле Linear",
                      description: null,
                      priority: "high",
                      position: "0|i00000:",
                      dueDate: new Date().toISOString(),
                      assigneeId: "u-1",
                      creatorId: "u-1",
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    }}
                  />
                </BoardColumn>

                {/* 3. Колонка Done */}
                <BoardColumn
                  column={{
                    id: "col-3",
                    boardId: "board-1",
                    name: "Готово",
                    position: "0|i00004:",
                    createdAt: new Date().toISOString(),
                  }}
                  count={1}
                >
                  <TaskCard
                    task={{
                      id: "t-4",
                      projectId: "p-1",
                      columnId: "col-3",
                      number: 95,
                      title: "Базовая дизайн-система и адаптивный App Shell",
                      description:
                        "Zustand UI стор, темная тема и shadcn примитивы",
                      priority: "low",
                      position: "0|i00004:",
                      dueDate: null,
                      assigneeId: "u-1",
                      creatorId: "u-1",
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    }}
                  />
                </BoardColumn>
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
