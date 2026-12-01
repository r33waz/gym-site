import { useRoutes, type RouteObject } from "react-router-dom";

import { publicRoutes } from "./public";
import { privateRoutes } from "./private";

// import { GuestRoute } from "./guards/guest-route";
// import { ProtectedRoute } from "./guards/protected-route";
// import { PermissionRoute } from "./guards/permission-route";

import type { AppRoute } from "./create-route";

// Convert custom routes into React Router routes.
const buildRoutes = (routes: AppRoute[]): RouteObject[] =>
  routes.map(({ access, privilegeScreen, children, ...route }) => {
    let element = route.element;

    // Prevent authenticated users from accessing guest pages.
    // if (access === "guest") {
    //   element = <GuestRoute>{element}</GuestRoute>;
    // }

    // // Check required permissions.
    // if (privilegeScreen?.length) {
    //   element = (
    //     <PermissionRoute requiredPermissions={privilegeScreen}>
    //       {element}
    //     </PermissionRoute>
    //   );
    // }

    // // Protect routes that require authentication.
    // if (access === "private") {
    //   element = <ProtectedRoute>{element}</ProtectedRoute>;
    // }

    return {
      ...route,
      element,
      children: children ? buildRoutes(children) : undefined,
    } as RouteObject;
  });

export const AppRouter = () => {
  // Combine public and private routes.
  const routes = buildRoutes([...publicRoutes, ...privateRoutes]);

  // Render the matching route.
  return useRoutes(routes);
};
