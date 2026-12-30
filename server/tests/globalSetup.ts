import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { TestProject } from "vitest/node";

const SERVER_ROOT = path.join(__dirname, "..");

export default function setup(project: TestProject): () => void {
  const { DATABASE_URL, UPLOADS_DIR } = project.config.env;
  // Without these, Prisma and the server would fall back to the development settings.
  if (!DATABASE_URL || !UPLOADS_DIR) {
    throw new Error("The test database URL and uploads folder must be set");
  }

  // `migrate deploy` only applies pending migrations. It never resets the database.
  execSync("npx prisma migrate deploy", {
    cwd: SERVER_ROOT,
    env: { ...process.env, DATABASE_URL, PRISMA_HIDE_UPDATE_MESSAGE: "1" },
    stdio: "inherit",
  });

  return function removeTestUploads(): void {
    fs.rmSync(UPLOADS_DIR, { recursive: true, force: true });
  };
}
