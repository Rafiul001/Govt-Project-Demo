import type { Context } from "hono";

/**
 * Standard JSON responses keyed by HTTP status code. Each helper returns a
 * `c.json({ message }, status)` response so handlers and middleware can return
 * it directly instead of throwing.
 */

export const badRequest = (c: Context, message = "Bad request") =>
  c.json({ message }, 400);

export const unauthorized = (c: Context, message = "Unauthorized") =>
  c.json({ message }, 401);

export const forbidden = (c: Context, message = "Forbidden") =>
  c.json({ message }, 403);

export const notFound = (c: Context, message = "Not found") =>
  c.json({ message }, 404);

export const conflict = (c: Context, message = "Conflict") =>
  c.json({ message }, 409);

export const internalError = (c: Context, message = "Internal server error") =>
  c.json({ message }, 500);
