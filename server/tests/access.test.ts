import { describe, expect, it } from "vitest";

import { api, sessionOf, createAdmin, createUser, type Method } from "./helpers.ts";

const ID = "64b000000000000000000009";

const adminRoutes: [Method, string][] = [
  ["get", "/api/admin/stats"],
  ["get", "/api/admin/notifications"],
  ["get", "/api/users/search"],
  ["put", `/api/users/${ID}`],
  ["delete", `/api/users/${ID}`],
  ["get", "/api/orders/search"],
  ["put", `/api/orders/${ID}`],
  ["post", "/api/products"],
  ["put", `/api/products/${ID}`],
  ["delete", `/api/products/${ID}`],
];

const signedInRoutes: [Method, string][] = [
  ["get", "/api/auth/profile"],
  ["put", "/api/auth/profile"],
  ["delete", "/api/auth/profile"],
  ["put", "/api/auth/profile/avatar"],
  ["delete", "/api/auth/profile/avatar"],
  ["post", "/api/orders"],
  ["get", "/api/orders/myorders"],
  ["delete", `/api/orders/${ID}`],
];

describe("admin routes", () => {
  it.each(adminRoutes)("%s %s needs an admin", async (method, url) => {
    const user = await createUser();
    const admin = await createAdmin();

    expect((await api()[method](url)).status).toBe(401);
    expect((await api()[method](url).set(sessionOf(user))).status).toBe(403);
    expect([401, 403]).not.toContain(
      (await api()[method](url).set(sessionOf(admin))).status,
    );
  });
});

describe("signed-in routes", () => {
  it.each(signedInRoutes)("%s %s needs a token", async (method, url) => {
    expect((await api()[method](url)).status).toBe(401);
  });
});

describe("CORS", () => {
  it("allows only FRONTEND_URL", async () => {
    const res = await api().get("/api/products").set("Origin", "https://evil.example");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });
});
