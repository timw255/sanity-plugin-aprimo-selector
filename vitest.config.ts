import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The plugin's own tests only -- `dev/` is a Studio for working on it,
    // not part of what ships.
    include: ["src/**/*.test.ts"],
  },
});
