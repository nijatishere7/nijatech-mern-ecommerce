import crypto from "crypto";
import jwt from "jsonwebtoken";
import type { Response, Test } from "supertest";
import { describe, expect, it, vi } from "vitest";

import User, { type UserDocument } from "../models/user.model.ts";
import {
  api,
  createAdmin,
  createUser,
  PASSWORD,
  sessionCookie,
  sessionOf,
} from "./helpers.ts";

const tokenOf = (res: Response) => sessionCookie(res)?.match(/^session=([^;]*)/)![1];

const login = async (user: UserDocument, password = PASSWORD) =>
  tokenOf(await api().post("/api/auth/login").send({ email: user.email, password }));

const withToken = (token?: string) => ({ Cookie: `session=${token}` });

const profileStatus = async (token?: string) =>
  (await api().get("/api/auth/profile").set(withToken(token))).status;

const changePassword = (token: string | undefined, password = "next-password") =>
  api()
    .put("/api/auth/profile")
    .set(withToken(token))
    .send({ currentPassword: PASSWORD, password });

describe("sessions", () => {
  it("last 7 days", async () => {
    const { iat, exp } = jwt.decode((await login(await createUser()))!) as jwt.JwtPayload;

    expect(exp! - iat!).toBe(7 * 24 * 60 * 60);
  });

  it("end everywhere when the password is changed, except where it was changed", async () => {
    const user = await createUser();
    const phone = await login(user);
    const laptop = await login(user);

    const res = await changePassword(laptop);

    expect(res.status).toBe(200);
    expect(await profileStatus(phone)).toBe(401);
    expect(await profileStatus(laptop)).toBe(401);
    expect(await profileStatus(tokenOf(res))).toBe(200);
    expect(await profileStatus(await login(user, "next-password"))).toBe(200);
  });

  it("end everywhere when the password is reset by email", async () => {
    const user = await createUser();
    const token = await login(user);
    await User.updateOne(
      { _id: user._id },
      {
        resetPasswordToken: crypto.createHash("sha256").update("raw").digest("hex"),
        resetPasswordExpires: new Date(Date.now() + 60_000),
      },
    );

    await api().post("/api/auth/reset-password/raw").send({ password: "next-password" });

    expect(await profileStatus(token)).toBe(401);
    expect(await profileStatus(await login(user, "next-password"))).toBe(200);
  });

  it("stay open when only the name is changed or another user changes a password", async () => {
    const user = await createUser();
    const token = await login(user);

    await api().put("/api/auth/profile").set(withToken(token)).send({ name: "New" });
    await changePassword(await login(await createUser()));

    expect(await profileStatus(token)).toBe(200);
  });

  // Accounts and tokens from before this feature have no version.
  it("from before the update keep working until the password changes", async () => {
    const user = await createUser();
    await User.collection.updateOne({ _id: user._id }, { $unset: { tokenVersion: "" } });
    const old = sessionOf(user).Cookie.split("=")[1];
    expect(await profileStatus(old)).toBe(200);

    expect((await changePassword(old)).status).toBe(200);

    expect(await profileStatus(old)).toBe(401);
  });

  it("never show the version in a response", async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const auth = sessionOf(admin);

    const bodies = [
      (await api().get("/api/users/search").set(auth)).body,
      (await api().put(`/api/users/${user._id}`).set(auth).send({ role: "admin" })).body,
      (await api().get("/api/auth/profile").set(auth)).body,
    ];

    expect(JSON.stringify(bodies)).not.toContain("tokenVersion");
  });
});

describe("session cookie", () => {
  const loginAt = async (frontendUrl: string) => {
    vi.stubEnv("FRONTEND_URL", frontendUrl);
    try {
      const { email } = await createUser();
      return await api().post("/api/auth/login").send({ email, password: PASSWORD });
    } finally {
      vi.unstubAllEnvs();
    }
  };

  it("can't be read by scripts, leaves only over HTTPS and never to other sites", async () => {
    const cookie = sessionCookie(await loginAt("https://shop.example"));

    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain("Path=/api");
    expect(cookie).toContain(`Max-Age=${7 * 24 * 60 * 60}`);
  });

  it("works without HTTPS on a developer's computer", async () => {
    expect(sessionCookie(await loginAt("http://localhost:5173"))).not.toContain("Secure");
  });

  it("is the only way in: a token in the old header is refused", async () => {
    const token = await login(await createUser());

    const res = await api().get("/api/auth/profile").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(401);
  });

  it("is found between other cookies", async () => {
    const token = await login(await createUser());

    const res = await api()
      .get("/api/auth/profile")
      .set("Cookie", `mysession=x; theme=dark; session=${token}; last=1`);

    expect(res.status).toBe(200);
  });

  it("no answer shows the token to scripts", async () => {
    const email = "new@example.com";
    const answers = [
      await api().post("/api/auth/register").send({ name: "A", email, password: PASSWORD }),
      await api().post("/api/auth/login").send({ email, password: PASSWORD }),
    ];
    answers.push(
      await api()
        .put("/api/auth/profile")
        .set(withToken(tokenOf(answers[1])))
        .send({ name: "B" }),
    );

    for (const res of answers) {
      expect(tokenOf(res)).toMatch(/^eyJ/);
      expect(res.text).not.toContain("eyJ");
    }
  });

  it.each<[string, (auth: { Cookie: string }) => Test]>([
    ["signing out", (auth) => api().post("/api/auth/logout").set(auth)],
    ["signing out without a session", () => api().post("/api/auth/logout")],
    ["deleting the account", (auth) => api().delete("/api/auth/profile").set(auth)],
  ])("is removed by %s", async (_name, send) => {
    const res = await send(sessionOf(await createUser()));

    expect(res.status).toBe(200);
    expect(sessionCookie(res)).toMatch(/^session=;.*Path=\/api;.*Expires=Thu, 01 Jan 1970/);
  });
});

describe("requests from other sites", () => {
  const rename = async (user: UserDocument, origin: string) =>
    (
      await api()
        .put("/api/auth/profile")
        .set(sessionOf(user))
        .set("Origin", origin)
        .send({ name: "Changed" })
    ).status;

  it("can't change anything", async () => {
    const user = await createUser();

    expect(await rename(user, "https://evil.example")).toBe(403);
    expect(await rename(user, "null")).toBe(403);
    expect((await User.findById(user._id))!.name).toBe("Test User");
  });

  it("are not confused with requests from the shop", async () => {
    expect(await rename(await createUser(), "http://localhost:5173")).toBe(200);
  });

  it("can still read public data", async () => {
    const res = await api().get("/api/products").set("Origin", "https://evil.example");

    expect(res.status).toBe(200);
  });
});
