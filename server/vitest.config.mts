import os from "node:os";
import path from "node:path";
import { defineConfig } from "vitest/config";

const DEFAULT_TEST_DATABASE_URL =
  "mysql://root:book_tracker_test@127.0.0.1:3307/book_tracker_test";

// The suite writes to whatever database it is given, so only accept one named for testing.
function resolveTestDatabaseUrl(): string {
  const databaseUrl = process.env.TEST_DATABASE_URL || DEFAULT_TEST_DATABASE_URL;
  const databaseName = new URL(databaseUrl).pathname.slice(1);
  if (!databaseName.endsWith("_test")) {
    throw new Error(`Refusing to run tests: database "${databaseName}" does not end in "_test"`);
  }
  return databaseUrl;
}

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: "./tests/globalSetup.ts",
    // Upload tests compare folder contents, so files must not run at the same time.
    fileParallelism: false,
    // Set every variable the server reads, so nothing falls through to server/.env.
    env: {
      DATABASE_URL: resolveTestDatabaseUrl(),
      JWT_SECRET: "test-only-secret",
      JWT_EXPIRES_IN: "1h",
      CLIENT_ORIGIN: "http://localhost:5173",
      PORT: "4000",
      UPLOADS_DIR: path.join(os.tmpdir(), `book-tracker-test-uploads-${process.pid}`),
    },
  },
});
