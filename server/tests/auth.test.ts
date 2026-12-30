import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";
import { env } from "../src/config/env";
import { authorization, createAccount, PASSWORD, uniqueEmail } from "./helpers";

describe("sign-up", () => {
  it("creates an account and signs it in", async () => {
    const email = uniqueEmail();

    const response = await request(app)
      .post("/api/auth/signup")
      .send({ email, password: PASSWORD, displayName: "  Reader  " })
      .expect(201);

    expect(response.body.user).toMatchObject({ email, displayName: "Reader" });
    expect(response.body.user).not.toHaveProperty("passwordHash");
    await request(app)
      .get("/api/users/me")
      .set({ Authorization: `Bearer ${response.body.token}` })
      .expect(200);
  });

  it.each([
    ["a missing email", { password: PASSWORD }],
    ["a malformed email", { email: "not-an-email", password: PASSWORD }],
    ["a missing password", { email: uniqueEmail() }],
    ["a 7 character password", { email: uniqueEmail(), password: "1234567" }],
  ])("rejects %s", async (_case, body) => {
    await request(app).post("/api/auth/signup").send(body).expect(400);
  });

  it("rejects an email that already has an account", async () => {
    const account = await createAccount();

    await request(app)
      .post("/api/auth/signup")
      .send({ email: account.email, password: PASSWORD })
      .expect(409);
  });
});

describe("login", () => {
  it("returns a token for the matching account", async () => {
    const account = await createAccount();

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: account.email, password: PASSWORD })
      .expect(200);

    const profile = await request(app)
      .get("/api/users/me")
      .set({ Authorization: `Bearer ${response.body.token}` })
      .expect(200);
    expect(profile.body.id).toBe(account.id);
  });

  it("answers a wrong password and an unknown email the same way", async () => {
    const account = await createAccount();

    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: account.email, password: "wrong-password" })
      .expect(401);
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: uniqueEmail(), password: PASSWORD })
      .expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body).not.toHaveProperty("token");
  });

  it("requires both fields", async () => {
    await request(app).post("/api/auth/login").send({ email: uniqueEmail() }).expect(400);
  });
});

describe("protected routes", () => {
  it.each([
    ["get", "/api/users/me"],
    ["patch", "/api/users/me"],
    ["post", "/api/users/me/avatar"],
    ["get", "/api/books"],
    ["post", "/api/books"],
    ["post", "/api/books/custom"],
    ["get", "/api/books/1"],
    ["patch", "/api/books/1"],
    ["delete", "/api/books/1"],
    ["get", "/api/stats"],
  ] as const)("%s %s requires a token", async (method, url) => {
    await request(app)[method](url).expect(401);
  });

  it("rejects forged and expired tokens", async () => {
    const account = await createAccount();
    const forged = jwt.sign({ userId: account.id }, "some-other-secret");
    const expired = jwt.sign({ userId: account.id }, env.jwtSecret, { expiresIn: -60 });

    for (const token of ["not-a-token", forged, expired]) {
      await request(app)
        .get("/api/users/me")
        .set(authorization({ ...account, token }))
        .expect(401);
    }
  });
});
