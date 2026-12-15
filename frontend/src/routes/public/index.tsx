// Import public module routes.

import { authRoutes } from "@/core/public/auth/auth.routes";
import { createRoute } from "../create-route";
import { lazy } from "react";
import { publicRoutesPath } from "../route.list";
const LandingPage = lazy(() => import("@/core/public/components/LandingPage"));
const PageNotFound = lazy(
  () => import("@/core/public/components/pageNotFound"),
);

// Combine all public routes.
export const publicRoutes = [
  createRoute({
    path: publicRoutesPath.baseRoute,
    element: <LandingPage />,
    access: "public",
  }),
  ...authRoutes,
  createRoute({
    path: "*",
    element: <PageNotFound />,
    access: "public",
  }),
];
