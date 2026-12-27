import crypto from "crypto";
import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";

import User from "../models/user.model.js";
import { api, bearer, createAdmin, createUser, PASSWORD } from "./helpers.js";

const login = async (user, password = PASSWORD) =>
  (await api().post("/api/auth/login").send({ email: user.email, password })).body.token;

const withToken = (token) => ({ Authorization: `Bearer ${token}` });

const profileStatus = async (token) =>
  (await api().get("/api/auth/profile").set(withToken(token))).status;

const changePassword = (token, password = "next-password") =>
  api()
    .put("/api/auth/profile")
    .set(withToken(token))
    .send({ currentPassword: PASSWORD, password });

describe("sessions", () => {
  it("last 7 days", async () => {
    const { iat, exp } = jwt.decode(await login(await createUser()));

    expect(exp - iat).toBe(7 * 24 * 60 * 60);
  });

  it("end everywhere when the password is changed, except where it was changed", async () => {
    const user = await createUser();
    const phone = await login(user);
    const laptop = await login(user);

    const res = await changePassword(laptop);

    expect(res.status).toBe(200);
    expect(await profileStatus(phone)).toBe(401);
    expect(await profileStatus(laptop)).toBe(401);
    expect(await profileStatus(res.body.token)).toBe(200);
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
    const old = bearer(user).Authorization.split(" ")[1];
    expect(await profileStatus(old)).toBe(200);

    expect((await changePassword(old)).status).toBe(200);

    expect(await profileStatus(old)).toBe(401);
  });

  it("never show the version in a response", async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const auth = bearer(admin);

    const bodies = [
      (await api().get("/api/users").set(auth)).body,
      (await api().put(`/api/users/${user._id}`).set(auth)).body,
      (await api().get("/api/auth/profile").set(auth)).body,
    ];

    expect(JSON.stringify(bodies)).not.toContain("tokenVersion");
  });
});
