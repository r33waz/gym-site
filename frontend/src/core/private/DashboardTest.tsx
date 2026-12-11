import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/core/public/auth/service";

const DashboardTest = () => {
  const navigate = useNavigate();
  const { mutate: logout, isPending } = useLogout();

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => navigate("/login"),
    });
  };

  return (
    <div className="p-6 border border-red-500">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Dashboard test route</h1>
        <Button
          variant="outline"
          onClick={handleLogout}
          disabled={isPending}
          className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" />
          {isPending ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </div>
  );
};

export default DashboardTest;
