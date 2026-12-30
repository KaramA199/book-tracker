// Tests never delete rows. Each one makes its own accounts and books, so they cannot collide.
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import request from "supertest";
import { app } from "../src/app";
import { env } from "../src/config/env";
import type { UploadKind } from "../src/middleware/upload.middleware";

export const PASSWORD = "password-123";

export const PNG_IMAGE = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpEkwAAAABJRU5ErkJggg==",
  "base64",
);

export interface Account {
  id: number;
  email: string;
  token: string;
}

export interface OpenLibraryBook {
  olKey: string;
  title: string;
  author: string;
}

export interface Entry {
  id: number;
  shelfStatus: string;
  rating: number | null;
  notes: string | null;
  book: {
    id: number;
    source: string;
    title: string;
    covers: { url: string }[];
  };
}

export function uniqueEmail(): string {
  return `${randomUUID()}@example.test`;
}

export async function createAccount(): Promise<Account> {
  const email = uniqueEmail();
  const response = await request(app)
    .post("/api/auth/signup")
    .send({ email, password: PASSWORD })
    .expect(201);
  return { id: response.body.user.id, email, token: response.body.token };
}

export function authorization(account: Account): { Authorization: string } {
  return { Authorization: `Bearer ${account.token}` };
}

export function makeBook(): OpenLibraryBook {
  return { olKey: `/works/${randomUUID()}`, title: "Test Book", author: "Test Author" };
}

export async function addEntry(account: Account, book = makeBook()): Promise<Entry> {
  const response = await request(app)
    .post("/api/books")
    .set(authorization(account))
    .send(book)
    .expect(201);
  return response.body;
}

export async function listEntries(account: Account): Promise<Entry[]> {
  const response = await request(app).get("/api/books").set(authorization(account)).expect(200);
  return response.body;
}

export function listUploads(kind: UploadKind): string[] {
  return fs.readdirSync(path.join(env.uploadsDir, kind)).sort();
}
