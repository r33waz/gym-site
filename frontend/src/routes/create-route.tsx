import type { ReactNode } from "react";

export type RouteAccess = "guest" | "private" | "public";

interface BaseAppRoute {
  element: ReactNode;
  access?: RouteAccess;
  privilegeScreen?: string[];
}

export interface AppIndexRoute extends BaseAppRoute {
  index: true;
  path?: never;
  children?: never;
}

export interface AppPathRoute extends BaseAppRoute {
  index?: false;
  path: string;
  children?: AppRoute[];
}

export type AppRoute = AppIndexRoute | AppPathRoute;

export const createRoute = <T extends AppRoute>(route: T): T => route;
