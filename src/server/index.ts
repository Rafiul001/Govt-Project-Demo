import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { config } from "./config";
import adminRouter from "./routes/admin.router";
import noticeRouter from "./routes/notice.router";
import { connectDB, disconnectDB } from "./utils/dbConnection";

await connectDB();

const app = new Hono();

// Allow the Vite client (port 3000) to call the API with auth cookies.
app.use(
  "*",
  cors({
    origin: config.clientOrigin,
    credentials: true,
  }),
);

app.route("/admin", adminRouter);
app.route("/notice", noticeRouter);

// Serve uploaded files (images, pdfs) from local storage. Public, read-only.
// Subdirs mirror the upload services; basename() blocks path traversal.
const FILE_SUBDIRS = new Set(["image", "pdf"]);
const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};
app.get(`${config.storage.urlPath}/:subdir/:fileName`, async (c) => {
  const { subdir, fileName } = c.req.param();
  if (!FILE_SUBDIRS.has(subdir)) {
    return c.notFound();
  }
  const filePath = join(config.storage.dir, subdir, basename(fileName));
  let data: Buffer;
  try {
    data = await readFile(filePath);
  } catch {
    return c.notFound();
  }
  const type =
    CONTENT_TYPES[extname(filePath).toLowerCase()] ??
    "application/octet-stream";
  // Copy into a fresh ArrayBuffer-backed Uint8Array, a valid Response body.
  const body = new Uint8Array(data);
  return new Response(body, {
    headers: { "Content-Type": type, "Content-Length": String(body.length) },
  });
});

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

// @hono/node-server's `serve` runs on both Node (production) and Bun (dev).
const server = serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Server listening on http://localhost:${info.port}`);
});

const shutdown = async (signal: string) => {
  console.log(`\nReceived ${signal}, shutting down...`);
  server.close();
  await disconnectDB();
  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
