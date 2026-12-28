import mongoose from "mongoose";
import { afterEach, describe, expect, it, vi } from "vitest";

import Product from "../models/product.model.ts";
import { api } from "./helpers.ts";

afterEach(() => vi.restoreAllMocks());

describe("GET /api/health", () => {
  it("answers ok without a login, and is never cached", async () => {
    const res = await api().get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("answers 503 while the database is not connected", async () => {
    vi.spyOn(mongoose.connection, "readyState", "get").mockReturnValue(0);

    const res = await api().get("/api/health");

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "database is not connected" });
  });
});

describe("request log", () => {
  const TOKEN = "a1".repeat(32);

  const logOf = async (send: () => Promise<unknown>) => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    log.mockClear();
    await send();
    return log.mock.calls.map(([line]) => line);
  };

  it("has one line per request, with its result and duration", async () => {
    expect(await logOf(() => api().get("/api/products"))).toEqual([
      expect.stringMatching(/^GET \/api\/products 200 \d+ms$/),
    ]);
    expect(await logOf(() => api().get("/api/nothing"))).toEqual([
      expect.stringMatching(/^GET \/api\/nothing 404 \d+ms$/),
    ]);
  });

  it("leaves out what people search for", async () => {
    const lines = await logOf(() => api().get("/api/products/search?search=aysel@example.com"));

    expect(lines).toEqual([expect.stringMatching(/^GET \/api\/products\/search 200 \d+ms$/)]);
  });

  // Anyone who reads the log could otherwise take over the account.
  it.each([
    ["used", {}],
    ["refused", { Origin: "https://evil.example" }],
  ])("hides a password reset token that was %s", async (_what, headers) => {
    const lines = await logOf(() =>
      api().post(`/api/auth/reset-password/${TOKEN}`).set(headers).send({ password: "new-password" }),
    );

    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("POST /api/auth/reset-password/[token] 4");
    expect(lines[0]).not.toContain(TOKEN);
  });

  it("hides the token however the address is written", async () => {
    const [line] = await logOf(() => api().post(`/API/Auth/Reset-Password/${TOKEN}`).send({}));

    expect(line).not.toContain(TOKEN);
  });

  it("leaves out health checks, which come every few seconds", async () => {
    expect(await logOf(() => api().get("/api/health"))).toEqual([]);
  });

  it("names the request that caused an error", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const problem = new Error("broken");
    vi.spyOn(Product, "find").mockImplementation(() => {
      throw problem;
    });

    await api().get("/api/products?x=1");

    expect(errors).toHaveBeenCalledExactlyOnceWith("GET /api/products failed:", problem);
  });
});
