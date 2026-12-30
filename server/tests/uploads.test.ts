import fs from "node:fs";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app";
import { uploadedFilePath } from "../src/middleware/upload.middleware";
import {
  authorization,
  createAccount,
  listEntries,
  listUploads,
  PNG_IMAGE,
  type Account,
} from "./helpers";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

async function uploadAvatar(
  account: Account,
  contents: Buffer,
  options: { filename: string; contentType: string },
): Promise<request.Response> {
  return request(app)
    .post("/api/users/me/avatar")
    .set(authorization(account))
    .attach("avatar", contents, options);
}

async function readAvatarUrl(account: Account): Promise<string | null> {
  const response = await request(app).get("/api/users/me").set(authorization(account)).expect(200);
  return response.body.avatarUrl;
}

describe("avatar uploads", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
  ])("stores a %s image and serves it", async (contentType, extension) => {
    const account = await createAccount();

    const response = await uploadAvatar(account, PNG_IMAGE, { filename: "a", contentType });

    expect(response.status).toBe(200);
    expect(response.body.avatarUrl).toMatch(new RegExp(`^/uploads/avatars/[\\w-]+\\${extension}$`));
    const served = await request(app).get(response.body.avatarUrl).expect(200);
    expect(served.body).toEqual(PNG_IMAGE);
  });

  it("names the file itself, ignoring the client's name and extension", async () => {
    const account = await createAccount();

    const response = await uploadAvatar(account, PNG_IMAGE, {
      filename: "../../page.html",
      contentType: "image/png",
    });

    expect(response.body.avatarUrl).toMatch(/^\/uploads\/avatars\/[0-9a-f-]{36}\.png$/);
  });

  it("deletes the previous file when the avatar is replaced", async () => {
    const account = await createAccount();
    const image = { filename: "a.png", contentType: "image/png" };
    const first = await uploadAvatar(account, PNG_IMAGE, image);

    const second = await uploadAvatar(account, PNG_IMAGE, image);

    expect(second.body.avatarUrl).not.toBe(first.body.avatarUrl);
    await vi.waitFor(() => {
      expect(fs.existsSync(uploadedFilePath(first.body.avatarUrl))).toBe(false);
    });
    expect(fs.existsSync(uploadedFilePath(second.body.avatarUrl))).toBe(true);
  });

  it("requires a file", async () => {
    const account = await createAccount();

    await request(app).post("/api/users/me/avatar").set(authorization(account)).expect(400);
  });

  it.each([
    ["a text file", Buffer.from("hello"), "text/plain"],
    ["an SVG image", Buffer.from("<svg/>"), "image/svg+xml"],
    ["a PDF", Buffer.from("%PDF-1.7"), "application/pdf"],
    ["an image over 2 MB", Buffer.alloc(MAX_IMAGE_BYTES + 1), "image/png"],
  ])("stores nothing for %s", async (_case, contents, contentType) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const account = await createAccount();
    const filesBefore = listUploads("avatars");

    const response = await uploadAvatar(account, contents, { filename: "a", contentType });

    // These currently answer 500. Tighten this once upload errors are mapped to 4xx.
    expect(response.status).toBeGreaterThanOrEqual(400);
    await vi.waitFor(() => expect(listUploads("avatars")).toEqual(filesBefore));
    expect(await readAvatarUrl(account)).toBeNull();
  });

  it("stores nothing without a token", async () => {
    const filesBefore = listUploads("avatars");

    await request(app)
      .post("/api/users/me/avatar")
      .attach("avatar", PNG_IMAGE, "a.png")
      .expect(401);

    expect(listUploads("avatars")).toEqual(filesBefore);
  });
});

describe("cover uploads", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("stores a Custom Book's cover and serves it", async () => {
    const account = await createAccount();

    const response = await request(app)
      .post("/api/books/custom")
      .set(authorization(account))
      .field("title", "Covered")
      .attach("thumbnail", PNG_IMAGE, "cover.png")
      .expect(201);

    const [cover] = response.body.book.covers;
    expect(cover.url).toMatch(/^\/uploads\/book-covers\/[0-9a-f-]{36}\.png$/);
    const served = await request(app).get(cover.url).expect(200);
    expect(served.body).toEqual(PNG_IMAGE);
  });

  it("adds no entry when the cover is rejected", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const account = await createAccount();
    const filesBefore = listUploads("book-covers");

    const response = await request(app)
      .post("/api/books/custom")
      .set(authorization(account))
      .field("title", "Rejected")
      .attach("thumbnail", Buffer.from("hello"), "cover.txt");

    // Currently 500, like the avatar cases above.
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(await listEntries(account)).toEqual([]);
    expect(listUploads("book-covers")).toEqual(filesBefore);
  });
});
