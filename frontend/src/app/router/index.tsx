import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage, RegisterPage, ProtectedRoute } from "@/features/auth";
import { AppShell } from "@/features/app-shell";
import { BoardPage } from "@/pages/board";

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
            <BoardPage />
          </AppShell>
        ),
      },
      {
        path: "/boards/:boardId",
        element: (
          <AppShell>
            <BoardPage />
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
