import type * as React from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useUIStore } from "@/shared/stores/ui.store";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const mobileSidebarOpen = useUIStore((state) => state.mobileSidebarOpen);
  const setMobileSidebarOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  );
  const openCreateTaskModal = useUIStore((state) => state.openCreateTaskModal);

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
        <Topbar onCreateTaskClick={() => openCreateTaskModal()} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
