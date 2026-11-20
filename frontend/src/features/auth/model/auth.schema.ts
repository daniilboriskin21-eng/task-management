import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email обязателен")
    .email("Некорректный email-адрес"),
  password: z.string().min(1, "Пароль обязателен"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа").max(100),
  email: z
    .string()
    .min(1, "Email обязателен")
    .email("Некорректный email-адрес"),
  password: z
    .string()
    .min(8, "Пароль должен содержать минимум 8 символов")
    .max(72),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
