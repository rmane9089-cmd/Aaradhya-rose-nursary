import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  const staticFrontend = mode === "static";

  return {
    build: {
      rollupOptions: {
        output: {
          assetFileNames: "assets/[hash][extname]",
        },
      },
    },
    plugins: [
      tailwindcss(),
      tanstackStart({
        server: { entry: "server" },
        ...(staticFrontend
          ? {
              prerender: {
                enabled: true,
                crawlLinks: true,
                failOnError: false,
              },
            }
          : {}),
      }),
      nitro({ preset: "node-server" }),
      viteReact(),
    ],
    resolve: { tsconfigPaths: true },
    server: {
      host: "127.0.0.1",
      port: 8080,
    },
  };
});
