import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarRail, useSidebar } from "../ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import Header from "./Header";
import {
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Suspense } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { authApi, authKeys } from "@/core/public/auth/service";
import { apiRequest } from "@/service/api.request";
import { LoadingFallback } from "@/components/common/LoadingFallback";



const CustomSidebarTrigger = () => {
  const { toggleSidebar, open, isMobile, openMobile } = useSidebar();
  const sidebarOpen = isMobile ? openMobile : open;

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleSidebar}
      className={cn(
        "absolute z-50 top-3 h-8 w-8 rounded-full border p-0 shadow-sm transition-transform",
        sidebarOpen ? "-left-5" : "left-3",
        "border-primary bg-primary text-primary-foreground active:scale-95 hover:bg-primary-hover hover:text-primary-foreground",
      )}
    >
      {sidebarOpen ? (
        <PanelLeftClose className="h-3 w-3  " />
      ) : (
        <PanelLeftOpen className="h-3 w-3" />
      )}
    </Button>
  );
};
const AuthenticatedLayoutContent = () => {
  // This hook forces the component tree to suspend until /user/me resolves
  useSuspenseQuery({
    queryKey: authKeys.me(),
    queryFn: () => apiRequest({ apiDetails: authApi.me }),
    staleTime: 30_000,
  });

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="relative flex min-w-0 flex-1 flex-col gap-2 border bg-background ">
        <CustomSidebarTrigger />
        <SidebarRail className="cursor-w-resize" />
        <Header />
        <Outlet />
      </main>
    </SidebarProvider>
  );
};

// 2. The Main Boundary Component
const MainLayout = () => {
  return (
    // The fallback element is shown ONLY while the pending promise inside is resolving
    <Suspense
      fallback={
        <LoadingFallback className="fixed inset-0 min-h-screen bg-background" />
      }
    >
      <AuthenticatedLayoutContent />
    </Suspense>
  );
};

export default MainLayout;
