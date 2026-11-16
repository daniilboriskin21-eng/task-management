import { useUIStore } from "@/shared/stores/ui.store";
import { Button } from "@/shared/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  Kanban,
  CheckSquare,
  FolderKanban,
  Settings,
  Plus,
  ChevronDown,
  Layers,
  Sparkles,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/entities/user";
import { cn } from "@/shared/lib/utils";

interface NavItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  active?: boolean;
}

const mainNavItems: NavItem[] = [
  { title: "Канбан-доска", icon: Kanban, active: true },
  { title: "Мои задачи", icon: CheckSquare, badge: "8" },
  { title: "Все проекты", icon: FolderKanban },
];

const projects = [
  { title: "Frontend App", color: "bg-emerald-500" },
  { title: "Fastify Backend", color: "bg-blue-500" },
  { title: "Mobile React Native", color: "bg-purple-500" },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-border bg-card transition-all duration-300 ease-in-out select-none",
        sidebarCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* 1. Селектор Воркспейса */}
      <div className="flex h-14 items-center border-b border-border px-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-between px-2 font-normal hover:bg-accent",
                sidebarCollapsed && "justify-center px-0",
              )}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-xs">
                  TM
                </div>
                {!sidebarCollapsed && (
                  <span className="truncate font-semibold text-sm">
                    Taskflow Space
                  </span>
                )}
              </div>
              {!sidebarCollapsed && (
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Рабочие пространства</DropdownMenuLabel>
            <DropdownMenuItem className="font-medium">
              <Layers className="mr-2 h-4 w-4" /> Taskflow Core
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Sparkles className="mr-2 h-4 w-4" /> Personal Tasks
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Plus className="mr-2 h-4 w-4" /> Создать воркспейс...
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 2. Навигационные ссылки */}
      <div className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-2">
        <nav className="space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const content = (
              <Button
                key={item.title}
                variant={item.active ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 px-3 text-sm font-medium",
                  sidebarCollapsed && "justify-center px-0",
                  item.active && "bg-secondary font-semibold text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1 truncate text-left">
                      {item.title}
                    </span>
                    {item.badge && (
                      <Badge variant="outline" className="ml-auto text-xs py-0">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Button>
            );

            if (sidebarCollapsed) {
              return (
                <Tooltip key={item.title}>
                  <TooltipTrigger asChild>{content}</TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{item.title}</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            return content;
          })}
        </nav>

        {/* Секция проектов */}
        {!sidebarCollapsed && (
          <div className="pt-2">
            <div className="flex items-center justify-between px-3 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <span>Проекты</span>
              <Button variant="ghost" size="icon" className="h-5 w-5">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <div className="space-y-1">
              {projects.map((proj) => (
                <Button
                  key={proj.title}
                  variant="ghost"
                  className="w-full justify-start gap-3 px-3 text-sm font-normal text-muted-foreground hover:text-foreground"
                >
                  <span
                    className={cn("h-2 w-2 rounded-full shrink-0", proj.color)}
                  />
                  <span className="truncate">{proj.title}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Подвал профиля */}
      <div className="border-t border-border p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 px-2",
                sidebarCollapsed && "justify-center px-0",
              )}
            >
              <Avatar className="h-8 w-8">
                {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
                <AvatarFallback>
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : "TM"}
                </AvatarFallback>
              </Avatar>
              {!sidebarCollapsed && (
                <div className="flex flex-1 flex-col items-start overflow-hidden text-left">
                  <span className="truncate text-sm font-medium">
                    {user?.name || "Гость"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.email || "Не авторизован"}
                  </span>
                </div>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Мой аккаунт</DropdownMenuLabel>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" /> Настройки профиля
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              onClick={() => logout()}
            >
              <LogOut className="mr-2 h-4 w-4" /> Выйти
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
