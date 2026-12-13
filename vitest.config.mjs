import { defineConfig } from "vitest/config";

process.loadEnvFile(".env.development");

export default defineConfig({
  test: {
    globalSetup: "./tests/global-setup.js",
  },
});
