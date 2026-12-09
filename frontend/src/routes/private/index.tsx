import MainLayout from "@/components/layouts/MainLayout";
import DashboardTest from "@/core/private/DashboardTest";
import { createRoute } from "../create-route";

export const privateRoutes = [
  createRoute({
    path: "/dashboard",
    element: <MainLayout />,
    access: "private",
    children: [
      createRoute({
        index: true,
        element: <DashboardTest />,
        access: "private",
      }),
    ],
  }),
];
