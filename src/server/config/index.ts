// Env loading differs by runtime: Bun (dev) auto-loads `.env` into
// `process.env`; Node (prod) loads it via `--env-file-if-exists=.env` in the
// `start:server` script, or relies on the host's injected environment.

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const config = {
  port: Number(process.env.PORT ?? 8000),
  mongodbUri: requireEnv("MONGODB_URI"),
  isProduction: process.env.NODE_ENV === "production",
  // Origin of the Vite client, allowed through CORS with credentials.
  clientOrigin: requireEnv("CLIENT_ORIGIN"),
  storage: {
    // Local filesystem root where all uploaded files are written. Each upload
    // service nests its files under its own subfolder (e.g. "pdf", "image").
    dir:
      process.env.STORAGE_DIR ??
      "/media/shah-md-rafiul-kadir/mydata/Projects/govt-project-storage",
    // Public URL prefix uploaded files are served under (see static route).
    urlPath: process.env.STORAGE_URL_PATH ?? "/files",
  },
  cloudinary: {
    // Single connection string from the Cloudinary dashboard, of the form
    // cloudinary://<api_key>:<api_secret>@<cloud_name>. The SDK reads it from
    // process.env automatically; we require it here to fail fast if it's unset.
    url: requireEnv("CLOUDINARY_URL"),
  },
  auth: {
    accessTokenSecret: requireEnv("ACCESS_TOKEN_SECRET"),
    refreshTokenSecret: requireEnv("REFRESH_TOKEN_SECRET"),
    // Lifetimes in seconds: access short-lived, refresh long-lived.
    accessTokenTtl: Number(process.env.ACCESS_TOKEN_TTL ?? 15 * 60), // 15m
    refreshTokenTtl: Number(process.env.REFRESH_TOKEN_TTL ?? 7 * 24 * 60 * 60), // 7d
  },
} as const;
