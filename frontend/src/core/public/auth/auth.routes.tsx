import { createRoute } from "@/routes/create-route";
import { lazy } from "react";

const LoginPage = lazy(() => import("../auth/login/login"));

export const authRoutes = [
  createRoute({
    path: "/login",
    element: <LoginPage />,
    access: "public",
  }),
];
