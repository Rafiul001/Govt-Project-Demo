import { devtools } from "@tanstack/devtools-vite";
import { defineConfig } from "vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";

const config = defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [devtools(), tailwindcss(), tanstackStart(), viteReact()],
  // In production, bundle every dependency into the SSR server output so it is
  // self-contained. The build is emitted to the repo-root `dist/frontend` (see
  // `build.outDir` below), away from `src/client/node_modules`; without this,
  // Node cannot resolve externalized deps like `@tanstack/react-router` at
  // runtime. Dev keeps deps external for faster HMR.
  ssr: { noExternal: mode === "production" || undefined },
  // Emit the frontend build into the repo-root `dist/frontend` (alongside the
  // API bundle in `dist/server`) instead of `src/client/dist`. TanStack Start
  // nests its own `client/` (browser) and `server/` (SSR) folders inside.
  build: { outDir: "../../dist/frontend", emptyOutDir: true },
}));

export default config;
