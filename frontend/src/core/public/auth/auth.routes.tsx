import { createRoute } from "@/routes/create-route";
import { publicRoutesPath } from "@/routes/route.list";
import { lazy } from "react";
import VerifyEmail from "./verifyEmail";
import CheckEmail from "./checkEmail";

const LoginPage = lazy(() => import("../auth/login/login"));
const RegisterPage = lazy(() => import("../auth/register/register"));

export const authRoutes = [
  createRoute({
    path: publicRoutesPath.login,
    element: <LoginPage />,
    access: "public",
  }),
  createRoute({
    path: publicRoutesPath.signup,
    element: <RegisterPage />,
    access: "public",
  }),
  createRoute({
    path: publicRoutesPath.verifyEmail,
    element: <VerifyEmail />,
    access: "public",
  }),
  createRoute({
    path: publicRoutesPath.checkEmail,
    element: <CheckEmail />,
    access: "public",
  }),
];
