import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/entities/user";
import { Skeleton } from "@/shared/ui/skeleton";

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // 1. Пока сессия проверяется — показываем полноэкранный лоадер (защита от мигания страницы логина)
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background p-6">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  // 2. Если не авторизован — отправляем на /login, запоминая, откуда пришел пользователь
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Если авторизован — рендерим дочерние защищенные страницы
  return <Outlet />;
}
