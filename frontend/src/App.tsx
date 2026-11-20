import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";
import { TooltipProvider } from "@/shared/ui/tooltip";

export function App() {
  return (
    <TooltipProvider delayDuration={150}>
      <RouterProvider router={router} />
    </TooltipProvider>
  );
}

export default App;
