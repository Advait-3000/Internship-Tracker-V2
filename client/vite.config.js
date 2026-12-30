import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const clientRoot = fileURLToPath(new URL(".", import.meta.url));

function validateApiUrl(value) {
  if (value === "/api") return;

  const url = URL.canParse(value) ? new URL(value) : null;
  if (
    !url ||
    url.protocol !== "https:" ||
    url.pathname !== "/api" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "Set VITE_API_URL in the client build environment to https://your-api-host/api or /api for a same-origin reverse proxy.",
    );
  }
}

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, clientRoot, ["VITE_API_URL", "DEV_API_TARGET"]);
  if (command === "build") {
    validateApiUrl(env.VITE_API_URL?.trim().replace(/\/+$/, ""));
  }

  const development = command === "serve" && !isPreview;
  return {
    server: development
      ? {
          proxy: {
            "/api": {
              target: env.DEV_API_TARGET || "http://localhost:5000",
              changeOrigin: true,
            },
          },
        }
      : {},
    plugins: [
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
    resolve: { alias: { "@": path.resolve(clientRoot, "src") } },
  };
});
