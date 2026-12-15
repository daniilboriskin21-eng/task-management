import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { Toaster } from "@/shared/ui/sonner";

export function App() {
  return (
    <TooltipProvider delayDuration={150}>
      <RouterProvider router={router} />
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
