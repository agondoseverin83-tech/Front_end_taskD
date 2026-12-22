import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["lib/mock-data.ts"],
      exclude: ["**/*.d.ts", "node_modules/**", "node_modules_old/**", ".next/**"],
      thresholds: {
        lines: 80,
        branches: 75,
        functions: 80,
      },
    },
  },
});
