import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  test: {
    // 4 na máquina de dev: menos RAM quando há vários agentes. No CI, o padrão do Vitest.
    maxWorkers: process.env.CI ? undefined : 4,
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
  },
});
