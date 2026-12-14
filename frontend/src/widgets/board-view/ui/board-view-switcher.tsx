import { Button } from "@/shared/ui/button";
import { Kanban, List } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export type BoardViewMode = "kanban" | "list";

interface BoardViewSwitcherProps {
  value: BoardViewMode;
  onChange: (mode: BoardViewMode) => void;
}

const viewOptions: Array<{
  mode: BoardViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { mode: "kanban", label: "Доска", icon: Kanban },
  { mode: "list", label: "Список", icon: List },
];

export function BoardViewSwitcher({ value, onChange }: BoardViewSwitcherProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-border bg-card p-0.5 shrink-0">
      {viewOptions.map((opt) => {
        const Icon = opt.icon;
        const isActive = value === opt.mode;

        return (
          <Button
            key={opt.mode}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(opt.mode)}
            className={cn(
              "h-7 px-2.5 text-xs gap-1.5 rounded-md",
              isActive
                ? "bg-accent text-foreground shadow-sm font-medium"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{opt.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
