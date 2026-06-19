import { AdminModel } from "@shared/db/models/Admin";
import type { IAdminTypes } from "@shared/enums/admin";
import type { TPublicAdmin } from "@shared/types";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import type { JWTPayload } from "hono/utils/jwt/types";
import { config } from "../config";
import { unauthorized } from "./responses";

// Hono bindings: apply `authenticator` and `c.get("admin")` is typed below.
export type THonoAppBindings = {
  Variables: {
    admin: TPublicAdmin;
  };
};

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";
const JWT_ALG = "HS256" as const;

type TokenType = "access" | "refresh";

type TokenPayload = JWTPayload & {
  sub: string;
  adminType: IAdminTypes;
  type: TokenType;
};

const nowInSeconds = () => Math.floor(Date.now() / 1000);

// Shared cookie attributes. In production the client (Netlify) and API (Render)
// live on different sites, so the auth cookies must be cross-site: SameSite=None
// requires Secure. In dev (same-site localhost) keep Lax over plain http. The
// deletion Set-Cookie (logout) must carry these same attributes or the browser
// rejects it cross-site and the cookie is never cleared.
const baseCookieOptions = () =>
  ({
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? "None" : "Lax",
    path: "/",
  }) as const;

const cookieOptions = (maxAge: number) =>
  ({
    ...baseCookieOptions(),
    maxAge,
  }) as const;

const signToken = (
  admin: TPublicAdmin,
  type: TokenType,
  secret: string,
  ttl: number,
): Promise<string> => {
  const payload: TokenPayload = {
    sub: String(admin._id),
    adminType: admin.adminType,
    type,
    iat: nowInSeconds(),
    exp: nowInSeconds() + ttl,
  };
  return sign(payload, secret, JWT_ALG);
};

const verifyToken = async (
  token: string,
  type: TokenType,
  secret: string,
): Promise<TokenPayload> => {
  const payload = (await verify(token, secret, JWT_ALG)) as TokenPayload;
  if (payload.type !== type) {
    throw new Error("Invalid token type");
  }
  return payload;
};

const loadAdmin = async (id: string): Promise<TPublicAdmin | null> => {
  const admin = await AdminModel.findById(id).select("-password").lean();
  return admin ?? null;
};

/** Issue a fresh access + refresh cookie pair for an admin. */
export const issueAuthCookies = async (
  c: Context,
  admin: TPublicAdmin,
): Promise<void> => {
  const { auth } = config;
  const [accessToken, refreshToken] = await Promise.all([
    signToken(admin, "access", auth.accessTokenSecret, auth.accessTokenTtl),
    signToken(admin, "refresh", auth.refreshTokenSecret, auth.refreshTokenTtl),
  ]);
  setCookie(c, ACCESS_COOKIE, accessToken, cookieOptions(auth.accessTokenTtl));
  setCookie(
    c,
    REFRESH_COOKIE,
    refreshToken,
    cookieOptions(auth.refreshTokenTtl),
  );
};

/** Clear both auth cookies (logout). Attributes must match issueAuthCookies so
 * the cross-site deletion Set-Cookie is accepted by the browser. */
export const clearAuthCookies = (c: Context): void => {
  const options = baseCookieOptions();
  deleteCookie(c, ACCESS_COOKIE, options);
  deleteCookie(c, REFRESH_COOKIE, options);
};

/**
 * Verify the access-token cookie and resolve the current admin. Throws a 401
 * when the cookie is missing, invalid, or the admin no longer exists.
 */
export const getAuthenticatedAdmin = async (
  c: Context,
): Promise<TPublicAdmin | Response> => {
  const token = getCookie(c, ACCESS_COOKIE);
  if (!token) {
    return unauthorized(c, "Not authenticated");
  }
  let payload: TokenPayload;
  try {
    payload = await verifyToken(token, "access", config.auth.accessTokenSecret);
  } catch {
    return unauthorized(c, "Invalid or expired token");
  }
  const admin = await loadAdmin(payload.sub);
  if (!admin) {
    return unauthorized(c, "Admin no longer exists");
  }
  return admin;
};

/**
 * Verifies a valid refresh token cookie and re-issues a fresh cookie pair.
 * Used by POST /admin/refresh.
 */
export const rotateRefreshToken = async (
  c: Context,
): Promise<TPublicAdmin | Response> => {
  const token = getCookie(c, REFRESH_COOKIE);
  if (!token) {
    return unauthorized(c, "Missing refresh token");
  }
  let payload: TokenPayload;
  try {
    payload = await verifyToken(
      token,
      "refresh",
      config.auth.refreshTokenSecret,
    );
  } catch {
    return unauthorized(c, "Invalid or expired session");
  }
  const admin = await loadAdmin(payload.sub);
  if (!admin) {
    return unauthorized(c, "Admin no longer exists");
  }
  await issueAuthCookies(c, admin);
  return admin;
};
