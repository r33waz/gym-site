// Import public module routes.

import { authRoutes } from "@/core/public/auth/auth.routes";

// Combine all public routes.
export const privateRoutes = [...authRoutes];
