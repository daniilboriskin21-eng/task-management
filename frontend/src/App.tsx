import { cn } from "@/shared/lib/utils";
import { CheckCircle2 } from "lucide-react";

export function App() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div
        className={cn(
          "flex max-w-md items-center gap-4 rounded-lg border border-border bg-card p-6 shadow-sm",
          "transition-all hover:shadow-md",
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Tailwind CSS & Design System
          </h2>
          <p className="text-sm text-muted-foreground">
            Базовая дизайн-система и утилита cn() успешно настроены.
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
