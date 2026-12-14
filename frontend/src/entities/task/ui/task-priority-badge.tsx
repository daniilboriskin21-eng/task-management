import type * as React from "react";
import { Badge } from "@/shared/ui/badge";
import type { TaskPriority } from "../model/types";
import { AlertCircle, Flame, Signal, Minus } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface TaskPriorityBadgeProps {
  priority: TaskPriority;
  className?: string;
}

const priorityConfig: Record<
  TaskPriority,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    variant: "destructive" | "default" | "secondary" | "outline";
  }
> = {
  urgent: { label: "Urgent", icon: Flame, variant: "destructive" },
  high: { label: "High", icon: AlertCircle, variant: "default" },
  medium: { label: "Medium", icon: Signal, variant: "secondary" },
  low: { label: "Low", icon: Minus, variant: "outline" },
  none: { label: "None", icon: Minus, variant: "outline" },
};

export function TaskPriorityBadge({
  priority,
  className,
}: TaskPriorityBadgeProps) {
  if (priority === "none") return null;

  const config = priorityConfig[priority] || priorityConfig.none;
  const Icon = config.icon;

  return (
    <Badge
      variant={config.variant}
      className={cn(
        "flex items-center gap-1 text-[10px] px-1.5 py-0 font-medium shrink-0",
        className,
      )}
    >
      <Icon className="h-3 w-3" />
      <span>{config.label}</span>
    </Badge>
  );
}
