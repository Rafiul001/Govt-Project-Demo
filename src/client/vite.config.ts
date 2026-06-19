import netlify from "@netlify/vite-plugin-tanstack-start";
import { devtools } from "@tanstack/devtools-vite";
import { defineConfig } from "vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";

const config = defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [devtools(), tailwindcss(), tanstackStart(), netlify(), viteReact()],
  // In production, bundle every dependency into the SSR output so the Netlify
  // serverless function is self-contained. Dev keeps deps external for HMR.
  ssr: { noExternal: mode === "production" || undefined },
}));

export default config;
