/**
 * Форматирует дедлайн задачи и определяет, просрочена ли она
 */
export function formatDueDate(dateString: string | null): {
  text: string;
  isOverdue: boolean;
} | null {
  if (!dateString) return null;

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return null;

  const now = new Date();
  const isOverdue = date < now;

  const formatted = date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
  });

  return { text: formatted, isOverdue };
}
