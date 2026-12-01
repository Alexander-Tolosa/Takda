import { defineConfig } from "vitest/config";

export default defineConfig({
  // The database tests boot an in-process Postgres, which takes a few seconds on a slow laptop.
  test: { include: ["src/**/*.test.ts", "tests/**/*.test.ts"], testTimeout: 60_000, hookTimeout: 60_000 },
});
