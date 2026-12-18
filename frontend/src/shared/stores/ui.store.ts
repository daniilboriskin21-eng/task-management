import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "dark" | "light" | "system";

interface UIState {
  theme: Theme;
  sidebarCollapsed: boolean;
  commandMenuOpen: boolean;
  mobileSidebarOpen: boolean;
  createTaskOpen: boolean;
  createTaskColumnId: string | null;
  activeWorkspaceId: string | null;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandMenuOpen: (open: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  openCreateTaskModal: (columnId?: string) => void;
  closeCreateTaskModal: () => void;
  setActiveWorkspaceId: (workspaceId: string | null) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: "dark", // Linear-стиль по умолчанию: тёмная тема
      sidebarCollapsed: false,
      commandMenuOpen: false,
      mobileSidebarOpen: false,
      createTaskOpen: false,
      createTaskColumnId: null,
      activeWorkspaceId: null,

      setTheme: (theme) => set({ theme }),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setCommandMenuOpen: (open) => set({ commandMenuOpen: open }),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      openCreateTaskModal: (columnId) =>
        set({
          createTaskOpen: true,
          createTaskColumnId: columnId ?? null,
        }),
      closeCreateTaskModal: () =>
        set({
          createTaskOpen: false,
          createTaskColumnId: null,
        }),
      setActiveWorkspaceId: (workspaceId) =>
        set({ activeWorkspaceId: workspaceId }),
    }),
    {
      name: "task-management-ui",
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        activeWorkspaceId: state.activeWorkspaceId,
      }),
    },
  ),
);
