import * as React from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useUIStore } from "@/shared/stores/ui.store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [createTaskOpen, setCreateTaskOpen] = React.useState(false);
  const mobileSidebarOpen = useUIStore((state) => state.mobileSidebarOpen);
  const setMobileSidebarOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* 1. Десктопный сайдбар */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* 2. Мобильный оверлей сайдбара */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
        >
          {/* Затемнение подложки */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in-0"
            onClick={() => setMobileSidebarOpen(false)}
          />
          {/* Контейнер сайдбара */}
          <div className="relative z-50 flex w-72 max-w-[80vw] animate-in slide-in-from-left duration-200">
            <Sidebar />
          </div>
        </div>
      )}

      {/* 3. Главная рабочая область */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Topbar onCreateTaskClick={() => setCreateTaskOpen(true)} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 bg-background">
          {children}
        </main>
      </div>

      {/* 4. Глобальный диалог создания задачи */}
      <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Создать новую задачу</DialogTitle>
            <DialogDescription>
              Задача будет добавлена на текущую доску проекта.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Input placeholder="Что нужно сделать?" autoFocus />
            <Input placeholder="Дополнительное описание (markdown)..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateTaskOpen(false)}>
              Отмена
            </Button>
            <Button onClick={() => setCreateTaskOpen(false)}>
              Создать задачу
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
