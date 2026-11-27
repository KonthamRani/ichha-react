/// <reference types="vitest/config" />
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  vite: {
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
    },
  } as any,
});
