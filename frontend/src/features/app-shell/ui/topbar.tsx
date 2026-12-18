import { useSearchParams } from "react-router-dom";
import { useUIStore, type Theme } from "@/shared/stores/ui.store";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  Laptop,
  Plus,
  Menu,
} from "lucide-react";

interface TopbarProps {
  onCreateTaskClick?: () => void;
}

export function Topbar({ onCreateTaskClick }: TopbarProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";

  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const mobileSidebarOpen = useUIStore((state) => state.mobileSidebarOpen);
  const setMobileSidebarOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  );
  const handleToggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const handleSearchChange = (value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value.trim()) {
          next.set("search", value);
        } else {
          next.delete("search");
        }
        return next;
      },
      { replace: true },
    );
  };

  const themeIcons: Record<Theme, React.ReactNode> = {
    light: <Sun className="h-4 w-4" />,
    dark: <Moon className="h-4 w-4" />,
    system: <Laptop className="h-4 w-4" />,
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 gap-4">
      {/* Левая часть: кнопка меню и хлебные крошки */}
      <div className="flex items-center gap-3">
        {/* Кнопка на смартфонах */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={handleToggleMobileSidebar}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Кнопка сворачивания десктопного сайдбара */}
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:inline-flex h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={toggleSidebar}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>

        {/* Хлебные крошки */}
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-muted-foreground">Taskflow</span>
          <span className="text-muted-foreground/40">/</span>
          <span className="font-semibold text-foreground">Frontend App</span>
          <span className="text-muted-foreground/40">/</span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            Канбан
          </span>
        </div>
      </div>

      {/* Правая часть: поиск, тема, кнопка создания задачи */}
      <div className="flex items-center gap-2">
        {/* Быстрый поиск задач */}
        <div className="relative hidden sm:block w-48 md:w-64">
          <Input
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Поиск по задачам..."
            className="h-8 pl-8 pr-12 text-xs bg-background"
          />
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <kbd className="absolute right-2 top-2 pointer-events-none hidden h-4 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
            /
          </kbd>
        </div>

        {/* Переключатель темы */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              {themeIcons[theme]}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>
              <Sun className="mr-2 h-4 w-4" /> Светлая
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              <Moon className="mr-2 h-4 w-4" /> Тёмная
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <Laptop className="mr-2 h-4 w-4" /> Системная
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Кнопка создания задачи */}
        <Button
          size="sm"
          className="h-8 gap-1.5 px-3"
          onClick={onCreateTaskClick}
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Новая задача</span>
          <kbd className="hidden md:inline-flex h-4 items-center rounded border border-primary-foreground/30 bg-primary-foreground/15 px-1 font-mono text-[10px] font-medium">
            C
          </kbd>
        </Button>
      </div>
    </header>
  );
}
