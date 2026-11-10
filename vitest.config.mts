import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Läser "paths" i tsconfig.json, så att `@/…` fungerar i testerna precis som i appen.
    tsconfigPaths: true,
  },
  test: {
    // prisma/: kontrollen av seed-datan mot appens scheman.
    include: ["src/**/*.test.ts", "prisma/**/*.test.ts"],
    environment: "node",
  },
});
