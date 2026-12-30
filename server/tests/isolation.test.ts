import fs from "node:fs";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { uploadedFilePath } from "../src/middleware/upload.middleware";
import {
  addEntry,
  authorization,
  createAccount,
  listEntries,
  makeBook,
  PNG_IMAGE,
  type Account,
  type Entry,
  type OpenLibraryBook,
} from "./helpers";

describe("cross-account isolation", () => {
  let owner: Account;
  let stranger: Account;
  let book: OpenLibraryBook;
  let ownersEntry: Entry;

  beforeEach(async () => {
    owner = await createAccount();
    stranger = await createAccount();
    book = makeBook();
    const entry = await addEntry(owner, book);
    const updated = await request(app)
      .patch(`/api/books/${entry.id}`)
      .set(authorization(owner))
      .send({ shelfStatus: "FINISHED", rating: 5, notes: "Private note" })
      .expect(200);
    ownersEntry = updated.body;
  });

  async function readOwnersEntry(): Promise<Entry> {
    const response = await request(app)
      .get(`/api/books/${ownersEntry.id}`)
      .set(authorization(owner))
      .expect(200);
    return response.body;
  }

  it("hides an entry from another account", async () => {
    await request(app)
      .get(`/api/books/${ownersEntry.id}`)
      .set(authorization(stranger))
      .expect(404);

    expect(await listEntries(stranger)).toEqual([]);
  });

  it("does not let another account change an entry", async () => {
    await request(app)
      .patch(`/api/books/${ownersEntry.id}`)
      .set(authorization(stranger))
      .send({ rating: 1, notes: "Overwritten", shelfStatus: "READING" })
      .expect(404);

    expect(await readOwnersEntry()).toEqual(ownersEntry);
  });

  it("does not let another account remove an entry", async () => {
    await request(app)
      .delete(`/api/books/${ownersEntry.id}`)
      .set(authorization(stranger))
      .expect(404);

    expect(await readOwnersEntry()).toEqual(ownersEntry);
  });

  it("keeps personal data off a book both accounts add", async () => {
    const strangersEntry = await addEntry(stranger, book);

    expect(strangersEntry.id).not.toBe(ownersEntry.id);
    expect(strangersEntry).toMatchObject({
      rating: null,
      notes: null,
      shelfStatus: "WANT_TO_READ",
    });

    await request(app)
      .delete(`/api/books/${strangersEntry.id}`)
      .set(authorization(stranger))
      .expect(204);
    expect(await readOwnersEntry()).toEqual(ownersEntry);
  });

  it("does not show another account a Custom Book", async () => {
    const custom = await request(app)
      .post("/api/books/custom")
      .set(authorization(owner))
      .field("title", "Private manuscript")
      .expect(201);

    await request(app)
      .get(`/api/books/${custom.body.id}`)
      .set(authorization(stranger))
      .expect(404);
    expect(await listEntries(stranger)).toEqual([]);
  });

  it("counts only the account's own entries in Stats", async () => {
    const response = await request(app).get("/api/stats").set(authorization(stranger)).expect(200);

    expect(response.body).toMatchObject({
      totalRead: 0,
      genreBreakdown: [],
      averageRating: null,
    });
  });

  it("changes only the signed-in profile and avatar", async () => {
    const uploaded = await request(app)
      .post("/api/users/me/avatar")
      .set(authorization(owner))
      .attach("avatar", PNG_IMAGE, "avatar.png")
      .expect(200);

    await request(app)
      .patch("/api/users/me")
      .set(authorization(stranger))
      .send({ displayName: "Stranger" })
      .expect(200);
    await request(app)
      .post("/api/users/me/avatar")
      .set(authorization(stranger))
      .attach("avatar", PNG_IMAGE, "avatar.png")
      .expect(200);

    const profile = await request(app).get("/api/users/me").set(authorization(owner)).expect(200);
    expect(profile.body).toMatchObject({ displayName: null, avatarUrl: uploaded.body.avatarUrl });
    expect(fs.existsSync(uploadedFilePath(uploaded.body.avatarUrl))).toBe(true);
  });
});
