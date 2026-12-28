import nodemailer from "nodemailer";
import { beforeEach, describe, expect, it, vi } from "vitest";

import User, { type UserDocument } from "../models/user.model.ts";
import { api, sessionOf, createUser, PASSWORD, sessionCookie } from "./helpers.ts";

const login = (email: string, password: string) =>
  api().post("/api/auth/login").send({ email, password });

describe("register", () => {
  const body = { name: "Aysel", email: "aysel@example.com", password: "secret123" };

  it("creates a normal user, hashes the password and starts a working session", async () => {
    const res = await api().post("/api/auth/register").send({ ...body, role: "admin" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: "Aysel", email: body.email, role: "user" });
    expect(res.body).not.toHaveProperty("password");

    const saved = await User.findOne({ email: body.email }).select("+password");
    expect(saved!.role).toBe("user");
    expect(saved!.password).toMatch(/^\$2[aby]\$/);

    const profile = await api()
      .get("/api/auth/profile")
      .set("Cookie", sessionCookie(res)!.split(";")[0]);
    expect(profile.status).toBe(200);
  });

  it("rejects an email that is already used", async () => {
    await createUser({ email: body.email });

    const res = await api().post("/api/auth/register").send(body);

    expect(res.status).toBe(400);
    expect(await User.countDocuments()).toBe(1);
  });
});

describe("login", () => {
  it("returns the user, without the password or the token", async () => {
    const user = await createUser();

    const res = await login(user.email, PASSWORD);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ _id: user.id, role: "user" });
    expect(res.body).not.toHaveProperty("token");
    expect(res.body).not.toHaveProperty("password");
  });

  it("rejects a wrong password and an unknown email the same way", async () => {
    const user = await createUser();

    const wrongPassword = await login(user.email, "wrong");
    const unknownEmail = await login("nobody@example.com", PASSWORD);

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});

describe("profile", () => {
  it("rejects a missing or invalid token", async () => {
    expect((await api().get("/api/auth/profile")).status).toBe(401);
    expect(
      (await api().get("/api/auth/profile").set("Cookie", "session=nope")).status,
    ).toBe(401);
  });

  it("rejects the token of a deleted account", async () => {
    const user = await createUser();
    await User.deleteOne({ _id: user._id });

    for (const url of ["/api/auth/profile", "/api/orders/myorders"]) {
      expect((await api().get(url).set(sessionOf(user))).status).toBe(401);
    }
  });

  it("reports a database failure as a server error, not a bad token", async () => {
    const user = await createUser();
    const auth = sessionOf(user);
    const findById = vi.spyOn(User, "findById").mockImplementation(() => {
      throw new Error("database is down");
    });

    const res = await api().get("/api/auth/profile").set(auth);
    findById.mockRestore();

    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain("database is down");
  });

  it("updates name, phone and address", async () => {
    const user = await createUser();
    const changes = { name: "New Name", phone: "+994501112233", address: "Ganja" };

    const res = await api().put("/api/auth/profile").set(sessionOf(user)).send(changes);

    expect(res.status).toBe(200);
    expect(await User.findById(user._id)).toMatchObject(changes);
  });

  it("returns the role after an update, so an admin stays an admin", async () => {
    const admin = await createUser({ role: "admin" });

    const res = await api()
      .put("/api/auth/profile")
      .set(sessionOf(admin))
      .send({ name: "New Name", role: "user" });

    expect(res.body).toMatchObject({ name: "New Name", role: "admin" });
  });

  it("changes the password only with the correct current password", async () => {
    const user = await createUser();
    const change = (body: object) =>
      api().put("/api/auth/profile").set(sessionOf(user)).send(body);

    expect((await change({ password: "next-password" })).status).toBe(400);
    expect(
      // Not 401: that would mean the session has ended.
      (await change({ password: "next-password", currentPassword: "wrong" })).status,
    ).toBe(400);
    expect((await login(user.email, PASSWORD)).status).toBe(200);

    expect(
      (await change({ password: "next-password", currentPassword: PASSWORD })).status,
    ).toBe(200);
    expect((await login(user.email, "next-password")).status).toBe(200);
    expect((await login(user.email, PASSWORD)).status).toBe(401);
  });

  it("deletes the caller's own account", async () => {
    const user = await createUser();
    const other = await createUser();

    const res = await api().delete("/api/auth/profile").set(sessionOf(user));

    expect(res.status).toBe(200);
    expect(await User.findById(user._id)).toBeNull();
    expect(await User.findById(other._id)).not.toBeNull();
  });
});

describe("password reset", () => {
  const sendMail = vi.mocked(nodemailer.createTransport().sendMail);

  beforeEach(() => sendMail.mockClear());

  const requestToken = async (user: UserDocument) => {
    const res = await api().post("/api/auth/forgot-password").send({ email: user.email });
    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledOnce();
    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe(user.email);
    expect(mail.from).toBe("Nijatech <shop@example.com>");
    return String(mail.html).match(/http:\/\/localhost:5173\/reset-password\/([a-f0-9]{64})/)![1];
  };

  const reset = (token: string, password: string) =>
    api().post(`/api/auth/reset-password/${token}`).send({ password });

  it("stores only a hash and lets the emailed token work once", async () => {
    const user = await createUser();
    const token = await requestToken(user);

    const saved = await User.findById(user._id).select("+resetPasswordToken");
    expect(saved!.resetPasswordToken).toMatch(/^[a-f0-9]{64}$/);
    expect(saved!.resetPasswordToken).not.toBe(token);

    expect((await reset(token, "brand-new-password")).status).toBe(200);
    expect((await login(user.email, "brand-new-password")).status).toBe(200);
    expect((await login(user.email, PASSWORD)).status).toBe(401);

    expect((await reset(token, "again")).status).toBe(400);
  });

  it("rejects an expired token", async () => {
    const user = await createUser();
    const token = await requestToken(user);
    await User.updateOne(
      { _id: user._id },
      { resetPasswordExpires: new Date(Date.now() - 1000) },
    );

    expect((await reset(token, "brand-new-password")).status).toBe(400);
    expect((await login(user.email, PASSWORD)).status).toBe(200);
  });
});
