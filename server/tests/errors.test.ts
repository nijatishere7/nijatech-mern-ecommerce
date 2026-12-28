import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";

import Order from "../models/order.model.ts";
import Product from "../models/product.model.ts";
import User from "../models/user.model.ts";
import { api, sessionOf, createAdmin, createUser, type Method } from "./helpers.ts";

const MESSAGE_ONLY = { message: expect.any(String) };

afterEach(() => vi.restoreAllMocks());

describe("bad requests", () => {
  it("answers broken JSON with 400", async () => {
    const res = await api()
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{broken");

    expect(res.status).toBe(400);
    expect(res.body).toEqual(MESSAGE_ONLY);
  });

  it("answers an unknown API address with 404", async () => {
    const res = await api().get("/api/nothing-here");

    expect(res.status).toBe(404);
    expect(res.body).toEqual(MESSAGE_ONLY);
  });

  it.each<[Method, string]>([
    ["put", "/api/orders/not-an-id"],
    ["delete", "/api/orders/not-an-id"],
    ["put", "/api/users/not-an-id"],
    ["delete", "/api/users/not-an-id"],
  ])("answers a malformed id with 400: %s %s", async (method, url) => {
    const res = await api()
      [method](url)
      .set(sessionOf(await createAdmin()))
      .send({ status: "shipped" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual(MESSAGE_ONLY);
  });

  it("answers a file in the wrong form field with 400", async () => {
    const res = await api()
      .put("/api/auth/profile/avatar")
      .set(sessionOf(await createUser()))
      .attach("wrong", Buffer.from("x"), "a.png");

    expect(res.status).toBe(400);
    expect(res.body).toEqual(MESSAGE_ONLY);
  });

  it("answers two sign-ups with the same email at the same time with 400", async () => {
    const user = await createUser();
    // Both requests passed the "already used" check before either was saved.
    vi.spyOn(User, "findOne").mockResolvedValue(null);

    const res = await api()
      .post("/api/auth/register")
      .send({ name: "B", email: user.email, password: "secret123" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: "Bu email artıq istifadə olunur" });
  });
});

describe("server failures", () => {
  let logged: MockInstance;
  beforeEach(() => {
    logged = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it.each<[Method, string, any, string]>([
    ["get", "/api/products", Product, "find"],
    ["get", "/api/products/category-counts", Product, "aggregate"],
    ["get", "/api/products/64b000000000000000000001", Product, "findById"],
    ["post", "/api/products", Product.prototype, "save"],
    ["get", "/api/orders/search", Order, "find"],
    ["get", "/api/orders/myorders", Order, "find"],
    ["get", "/api/users/search", User, "find"],
    ["post", "/api/auth/login", User, "findOne"],
    ["post", "/api/auth/forgot-password", User, "findOne"],
  ])("hides details and logs them: %s %s", async (method, url, model, fn) => {
    const auth = sessionOf(await createAdmin());
    vi.spyOn(model, fn).mockImplementation(() => {
      throw new Error("secret-host:27017 refused");
    });

    const res = await api()
      [method](url)
      .set(auth)
      .send(method === "post" ? { email: "a@example.com", password: "x" } : undefined);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ message: "Server xətası" });
    expect(logged.mock.calls.flat().map(String).join()).toContain("secret-host");
  });
});
