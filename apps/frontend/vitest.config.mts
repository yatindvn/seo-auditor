import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    // One jsdom worker per logical core oversubscribes CPU/RAM on many-core
    // machines, and timing-sensitive tests then fail at random. Half the
    // cores is faster overall and stable.
    maxWorkers: "50%",
    // Headroom for user-event heavy tests on slower machines / CI.
    testTimeout: 15000,
  },
  resolve: {
    alias: {
      "@/": path.resolve(import.meta.dirname, "./") + "/",
    },
  },
});
