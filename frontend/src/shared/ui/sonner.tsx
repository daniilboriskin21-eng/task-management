import { Toaster as Sonner } from "sonner";
import { useUIStore } from "@/shared/stores/ui.store";

export function Toaster() {
  const theme = useUIStore((state) => state.theme);

  return (
    <Sonner theme={theme} richColors position="bottom-right" closeButton />
  );
}
