import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Unit tests for the logic in lib/ (tests/unit). Smoke tests of the
// running site will live in tests/e2e and run with Playwright instead.
export default defineConfig({
  resolve: {
    alias: { "@": root(".") },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
