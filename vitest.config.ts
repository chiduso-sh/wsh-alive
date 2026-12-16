import { defineConfig } from "vitest/config";
import path from "path";

// Vitest config for unit and route-handler tests.
// - `@/` mirrors the tsconfig path alias.
// - `server-only` is aliased to an empty module: many lib files import it to
//   fail loudly outside a React Server environment, which Vitest is not.
export default defineConfig({
  resolve: {
    alias: {
      "server-only": path.resolve(__dirname, "tests/stubs/empty.ts"),
      "@": path.resolve(__dirname),
    },
  },
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts"],
    clearMocks: true,
  },
});
