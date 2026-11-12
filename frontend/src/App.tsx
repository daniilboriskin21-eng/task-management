import { Button } from "@/shared/ui/button";
import { useUIStore, type Theme } from "@/shared/stores/ui.store";
import { Moon, Sun, Laptop, PanelLeftClose, PanelLeftOpen } from "lucide-react";

export function App() {
  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);

  const themes: { value: Theme; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: "Светлая", icon: <Sun /> },
    { value: "dark", label: "Тёмная", icon: <Moon /> },
    { value: "system", label: "Системная", icon: <Laptop /> },
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Zustand UI Store & ThemeProvider
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Текущая тема:{" "}
          <span className="font-mono text-foreground">{theme}</span> | Сайдбар:{" "}
          <span className="font-mono text-foreground">
            {sidebarCollapsed ? "свернут" : "развернут"}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {themes.map((item) => (
          <Button
            key={item.value}
            variant={theme === item.value ? "default" : "outline"}
            onClick={() => setTheme(item.value)}
          >
            {item.icon}
            {item.label}
          </Button>
        ))}
      </div>

      <Button variant="secondary" onClick={toggleSidebar}>
        {sidebarCollapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        Переключить состояние сайдбара
      </Button>
    </div>
  );
}

export default App;
