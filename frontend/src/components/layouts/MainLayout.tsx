import { Outlet } from "react-router-dom";
import {
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "../ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import Header from "./Header";
import {
  ArrowLeft,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

const CustomSidebarTrigger = () => {
  const { toggleSidebar, open } = useSidebar();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleSidebar}
      className={cn(
        "absolute -left-5  z-50 top-3 h-8 w-8 rounded-full border bg-background p-0 shadow-sm transition-transform",
        "active:scale-95  text-green-primary hover:bg-green-primary hover:text-white",
      )}
    >
      {open ? (
        <PanelLeftClose className="h-3 w-3  " />
      ) : (
        <PanelLeftOpen className="h-3 w-3" />
      )}
    </Button>
  );
};
const MainLayout = () => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="min-w-0 flex-1 gap-5 border relative">
        <CustomSidebarTrigger />
        <SidebarRail className="cursor-w-resize" />
        <Header />
        <Outlet />
      </main>
    </SidebarProvider>
  );
};

export default MainLayout;
