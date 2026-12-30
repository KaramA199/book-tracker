import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";
import {
  addEntry,
  authorization,
  createAccount,
  listEntries,
  makeBook,
} from "./helpers";

describe("adding to the library", () => {
  it("puts a searched book on Want to Read by default", async () => {
    const account = await createAccount();
    const book = makeBook();

    const entry = await addEntry(account, book);

    expect(entry.shelfStatus).toBe("WANT_TO_READ");
    expect(entry.book).toMatchObject({ source: "OPEN_LIBRARY", title: book.title });
    const entries = await listEntries(account);
    expect(entries.map(({ id }) => id)).toEqual([entry.id]);
  });

  it("puts it on the chosen shelf", async () => {
    const account = await createAccount();

    await request(app)
      .post("/api/books")
      .set(authorization(account))
      .send({ ...makeBook(), shelfStatus: "READING" })
      .expect(201);

    const reading = await request(app)
      .get("/api/books?shelf=READING")
      .set(authorization(account))
      .expect(200);
    const finished = await request(app)
      .get("/api/books?shelf=FINISHED")
      .set(authorization(account))
      .expect(200);
    expect(reading.body).toHaveLength(1);
    expect(finished.body).toHaveLength(0);
  });

  it("keeps one entry per account and book", async () => {
    const account = await createAccount();
    const book = makeBook();
    await addEntry(account, book);

    await request(app).post("/api/books").set(authorization(account)).send(book).expect(409);

    expect(await listEntries(account)).toHaveLength(1);
  });

  it.each([
    ["a missing key", { title: "Test Book" }],
    ["a missing title", { olKey: makeBook().olKey }],
    ["an unknown shelf", { ...makeBook(), shelfStatus: "ABANDONED" }],
  ])("rejects %s", async (_case, body) => {
    const account = await createAccount();

    await request(app).post("/api/books").set(authorization(account)).send(body).expect(400);

    expect(await listEntries(account)).toHaveLength(0);
  });

  it("adds a Custom Book on Want to Read", async () => {
    const account = await createAccount();

    const response = await request(app)
      .post("/api/books/custom")
      .set(authorization(account))
      .field("title", "  My Manuscript  ")
      .expect(201);

    expect(response.body.shelfStatus).toBe("WANT_TO_READ");
    expect(response.body.book).toMatchObject({
      source: "CUSTOM",
      title: "My Manuscript",
      covers: [],
    });
  });

  it("requires a title for a Custom Book", async () => {
    const account = await createAccount();

    await request(app)
      .post("/api/books/custom")
      .set(authorization(account))
      .field("title", "   ")
      .expect(400);

    expect(await listEntries(account)).toHaveLength(0);
  });
});

describe("removing from the library", () => {
  it("removes only the chosen entry", async () => {
    const account = await createAccount();
    const removed = await addEntry(account);
    const kept = await addEntry(account);

    await request(app).delete(`/api/books/${removed.id}`).set(authorization(account)).expect(204);

    await request(app).get(`/api/books/${removed.id}`).set(authorization(account)).expect(404);
    await request(app).delete(`/api/books/${removed.id}`).set(authorization(account)).expect(404);
    const entries = await listEntries(account);
    expect(entries.map(({ id }) => id)).toEqual([kept.id]);
  });

  it("allows the same book to be added again", async () => {
    const account = await createAccount();
    const book = makeBook();
    const entry = await addEntry(account, book);
    await request(app).delete(`/api/books/${entry.id}`).set(authorization(account)).expect(204);

    await addEntry(account, book);

    expect(await listEntries(account)).toHaveLength(1);
  });

  it("rejects an id that is not a number", async () => {
    const account = await createAccount();

    await request(app).delete("/api/books/abc").set(authorization(account)).expect(400);
  });
});
