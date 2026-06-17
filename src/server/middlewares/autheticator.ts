import type { IAdminTypes } from "@shared/enums/admin";
import type { MiddlewareHandler } from "hono";
import { getAuthenticatedAdmin, type THonoAppBindings } from "../utils/auth";
import { forbidden } from "../utils/responses";

/**
 * Authenticator middleware factory. Reads the access-token cookie, loads the
 * admin, and exposes it via `c.get("admin")` on routes typed with
 * `THonoAppBindings`.
 *
 * Pass one or more `IAdminTypes` to restrict the route to those admin types.
 * Called with no arguments, any authenticated admin may access the route.
 */
export const authenticator =
  (...allowed: IAdminTypes[]): MiddlewareHandler<THonoAppBindings> =>
  async (c, next) => {
    const admin = await getAuthenticatedAdmin(c);
    if (admin instanceof Response) {
      return admin;
    }
    if (allowed.length > 0 && !allowed.includes(admin.adminType)) {
      return forbidden(c, "Insufficient permissions");
    }
    c.set("admin", admin);
    await next();
  };
