import ky, { HTTPError } from "ky";
import { API_URLS } from "./apiUrls";

// Base URL of the Hono backend. Required — set VITE_API_URL in the client `.env`.
const API_BASE_URL = import.meta.env.VITE_API_URL;
if (!API_BASE_URL) {
  throw new Error("Missing required environment variable: VITE_API_URL");
}

/**
 * Shared ky instance for the whole client.
 *
 * - `credentials: "include"` sends the httpOnly auth cookies on every request.
 * - On a `401` the response hook transparently rotates the session via
 *   `/admin/refresh` and retries the original request once.
 */
export const apiClient = ky.create({
  prefix: API_BASE_URL,
  credentials: "include",
  retry: 0,
  hooks: {
    afterResponse: [
      async ({ request, response }) => {
        // Don't try to refresh the refresh/login calls themselves.
        const isAuthCall =
          request.url.endsWith(API_URLS.admin.refresh) ||
          request.url.endsWith(API_URLS.admin.login);

        if (response.status !== 401 || isAuthCall) {
          return response;
        }

        try {
          await ky.post(API_URLS.admin.refresh, {
            prefix: API_BASE_URL,
            credentials: "include",
          });
        } catch {
          return response;
        }

        // Retry the original request with the rotated cookies.
        return apiClient(request);
      },
    ],
  },
});

/** Extract a human-readable message from a thrown ky HTTPError. */
export const getApiErrorMessage = async (
  error: unknown,
  fallback = "Something went wrong",
): Promise<string> => {
  if (error instanceof HTTPError) {
    try {
      const body = (await error.response.json()) as { message?: string };
      if (body?.message) return body.message;
    } catch {
      // response had no JSON body
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
