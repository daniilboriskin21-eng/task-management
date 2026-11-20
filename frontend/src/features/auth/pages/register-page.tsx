import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { registerSchema, type RegisterFormData } from "../model/auth.schema";
import { useAuth } from "@/entities/user";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { AppApiError } from "@/shared/types/api";
import { AlertCircle, Lock, Mail, User as UserIcon } from "lucide-react";

export function RegisterPage() {
  const { register: registerUser, isRegistering } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setServerError(null);
      await registerUser(data);
      navigate("/", { replace: true });
    } catch (err) {
      if (err instanceof AppApiError) {
        setServerError(err.message);
      } else {
        setServerError("Ошибка при регистрации. Попробуйте еще раз.");
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-border bg-card p-8 shadow-lg">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            TM
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Регистрация</h1>
          <p className="text-xs text-muted-foreground">
            Создайте аккаунт для начала работы в Taskflow
          </p>
        </div>

        {serverError && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Ваше имя
            </label>
            <div className="relative">
              <Input
                placeholder="Ваше имя"
                className="pl-9"
                {...register("name")}
              />
              <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Email</label>
            <div className="relative">
              <Input
                type="email"
                placeholder="name@example.com"
                className="pl-9"
                {...register("email")}
              />
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Пароль
            </label>
            <div className="relative">
              <Input
                type="password"
                placeholder="Минимум 8 символов"
                className="pl-9"
                {...register("password")}
              />
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            {errors.password && (
              <p className="text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isRegistering}>
            {isRegistering ? "Создание..." : "Создать аккаунт"}
          </Button>
        </form>

        <div className="text-center text-xs text-muted-foreground">
          Уже есть аккаунт?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Войти
          </Link>
        </div>
      </div>
    </div>
  );
}
