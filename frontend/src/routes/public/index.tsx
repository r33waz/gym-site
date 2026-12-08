// Import public module routes.

import { authRoutes } from "@/core/public/auth/auth.routes";
import { createRoute } from "../create-route";
import { lazy } from "react";
const LandingPage = lazy(() => import("@/core/public/components/LandingPage"));
const RootLayout = lazy(() => import("@/core/private/Root"));
const PageNotFound = lazy(
  () => import("@/core/public/components/pageNotFound"),
);

// Combine all public routes.
export const publicRoutes = [
  createRoute({
    path: "/",
    element: <LandingPage />,
    access: "public",
  }),
  createRoute({
    path: "/dashboard",
    element: <RootLayout />,
    access: "public",
    children: [
      createRoute({
        index: true,
        element: <main className="p-6">Dashboard test route</main>,
        access: "public",
      }),
    ],
  }),
  ...authRoutes,
  createRoute({
    path: "*",
    element: <PageNotFound />,
    access: "public",
  }),
];
