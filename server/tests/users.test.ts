import { describe, expect, it } from "vitest";

import User from "../models/user.model.ts";
import { api, sessionOf, createAdmin, createUser } from "./helpers.ts";

const SECRETS = ["password", "resetPasswordToken", "resetPasswordExpires"];

const createUserWithPendingReset = () =>
  createUser({
    resetPasswordToken: "a".repeat(64),
    resetPasswordExpires: new Date(Date.now() + 60_000),
  });

describe("admin user management", () => {
  it("lists users without passwords or reset tokens", async () => {
    const user = await createUserWithPendingReset();

    const res = await api().get("/api/users/search").set(sessionOf(await createAdmin()));

    const listed = res.body.users.find((u: { _id: string }) => u._id === user.id);
    expect(listed).toMatchObject({ name: user.name, email: user.email, role: "user" });
    for (const field of SECRETS) expect(listed).not.toHaveProperty(field);
  });

  it("changes a role without returning passwords or reset tokens", async () => {
    const user = await createUserWithPendingReset();

    const res = await api()
      .put(`/api/users/${user.id}`)
      .set(sessionOf(await createAdmin()))
      .send({ role: "admin" });

    expect(res.body).toMatchObject({ _id: user.id, role: "admin" });
    for (const field of SECRETS) expect(res.body).not.toHaveProperty(field);
    expect((await User.findById(user._id))!.role).toBe("admin");
  });
});
