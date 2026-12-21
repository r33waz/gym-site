import { createRoute } from "@/routes/create-route";
import { publicRoutesPath } from "@/routes/route.list";
import { lazy } from "react";

const LoginPage = lazy(() => import("../auth/login/login"));
const RegisterPage = lazy(() => import("../auth/register/register"));
const VerifyEmail = lazy(() => import("../auth/verifyEmail/index"));
const CheckEmail = lazy(() => import("../auth/checkEmail/index"));
const ForgotPassword = lazy(() => import("../auth/forgetPassword/index"));
const ResetPassword = lazy(() => import("../auth/forgetPassword/index"));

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
    path: publicRoutesPath.forgotPassword,
    element: <ForgotPassword />,
    access: "public",
  }),
  createRoute({
    path: publicRoutesPath.resetPassword,
    element: <ResetPassword />,
    access: "public",
  }),
];
