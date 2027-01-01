import nodemailer from "nodemailer";
import type { Response } from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api, sessionOf, createUser, PASSWORD } from "./helpers.ts";

const sendMail = vi.mocked(nodemailer.createTransport().sendMail);
beforeEach(() => sendMail.mockClear());

const repeat = async (times: number, send: (i: number) => PromiseLike<Response>) => {
  const statuses = [];
  for (let i = 0; i < times; i++) statuses.push((await send(i)).status);
  return statuses;
};

const expectLimited = (res: Response) => {
  expect(res.status).toBe(429);
  expect(res.body).toEqual({ message: expect.any(String) });
  // Without this header the browser hides the message from the site.
  expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
};

describe("login limits", () => {
  const login = (email: string, password: string, ip?: string) =>
    api(ip).post("/api/auth/login").send({ email, password });

  it("locks an account for a while after 10 wrong passwords from any address", async () => {
    const user = await createUser();

    const statuses = await repeat(10, () => login(user.email, "wrong"));

    expect(new Set(statuses)).toEqual(new Set([401]));
    expectLimited(await login(user.email, PASSWORD));
    expect((await login((await createUser()).email, PASSWORD)).status).toBe(200);
  });

  it("blocks one address after 20 failures on different accounts", async () => {
    const ip = "203.0.113.1";

    const statuses = await repeat(20, (i: number) => login(`guess${i}@example.com`, "x", ip));

    expect(new Set(statuses)).toEqual(new Set([401]));
    expectLimited(await login("another@example.com", "x", ip));
    expect((await login("another@example.com", "x")).status).toBe(401);
  });

  it("is not fooled by a made-up X-Forwarded-For header", async () => {
    const send = (i: number) =>
      login(`spoof${i}@example.com`, "x", "203.0.113.2").set("X-Forwarded-For", `1.1.1.${i}`);

    await repeat(20, send);

    expectLimited(await send(21));
  });

  it("does not count successful logins", async () => {
    const user = await createUser();

    const statuses = await repeat(12, () => login(user.email, PASSWORD, "203.0.113.3"));

    expect(new Set(statuses)).toEqual(new Set([200]));
  });
});

// The site forwards API requests, so they all arrive from the site's address.
describe("requests forwarded by the site", () => {
  const login = (i: number, headers: Record<string, string>) =>
    api("198.51.100.1")
      .post("/api/auth/login")
      .set(headers)
      .send({ email: `f${i}-${headers["X-Forwarded-For"]}@example.com`, password: "x" });

  beforeEach(() => vi.stubEnv("API_PROXY_SECRET", "test-proxy-secret"));
  afterEach(() => vi.unstubAllEnvs());

  it("are limited per visitor", async () => {
    // Proxies on the way add their own address at the end.
    const visitor = (ip: string) => ({
      "X-Proxy-Secret": "test-proxy-secret",
      "X-Forwarded-For": `${ip}, 198.51.100.1`,
    });

    await repeat(20, (i: number) => login(i, visitor("203.0.113.10")));

    expectLimited(await login(21, visitor("203.0.113.10")));
    expect((await login(22, visitor("203.0.113.11"))).status).toBe(401);
  });

  it.each([
    ["a wrong secret", "wrong", "test-proxy-secret"],
    ["no secret", undefined, "test-proxy-secret"],
    // Vercel sends this text when the setting is missing there.
    ["the secret not set anywhere", "$API_PROXY_SECRET", ""],
  ])("count as one visitor with %s", async (_case, sent, configured) => {
    vi.stubEnv("API_PROXY_SECRET", configured);
    const send = (i: number) =>
      login(i, {
        ...(sent && { "X-Proxy-Secret": sent }),
        "X-Forwarded-For": `203.0.113.${20 + i}`,
      });

    await repeat(20, send);

    expectLimited(await send(21));
  });
});

describe("other limits", () => {
  it.each([["known"], ["unknown"]])(
    "sends at most 3 reset emails an hour to a %s address",
    async (kind) => {
      const email = kind === "known" ? (await createUser()).email : "nobody@example.com";
      const send = () => api().post("/api/auth/forgot-password").send({ email });

      expect(await repeat(3, send)).toEqual([200, 200, 200]);
      expectLimited(await send());
      expect(sendMail).toHaveBeenCalledTimes(kind === "known" ? 3 : 0);
    },
  );

  it.each([
    ["sign-ups", "/api/auth/register"],
    ["reset requests", "/api/auth/forgot-password"],
    ["reset attempts", "/api/auth/reset-password/abc"],
  ])("allows 20 %s an hour from one address", async (name, url) => {
    const send = () => api(`203.0.113.${url.length + 100}`).post(url).send({});

    expect(new Set(await repeat(20, send))).toEqual(new Set([400]));
    expectLimited(await send());
  });

  it("allows 20 profile or picture changes an hour per user", async () => {
    const auth = sessionOf(await createUser());
    const send = () => api().put("/api/auth/profile/avatar").set(auth);

    expect(new Set(await repeat(20, send))).toEqual(new Set([400]));
    expectLimited(await send());
    expectLimited(await api().put("/api/auth/profile").set(auth).send({ name: "A" }));
    expectLimited(await api().delete("/api/auth/profile/avatar").set(auth));
    expect(
      (await api().put("/api/auth/profile").set(sessionOf(await createUser())).send({ name: "A" }))
        .status,
    ).toBe(200);
  });
});

describe("response headers", () => {
  it("sends security headers and does not name the framework", async () => {
    const { headers } = await api().get("/api/products");

    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["strict-transport-security"]).toMatch(/max-age=\d+/);
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers).not.toHaveProperty("x-powered-by");
  });
});

describe("reset link address", () => {
  const linkFor = async (frontendUrl?: string) => {
    vi.stubEnv("FRONTEND_URL", frontendUrl);
    try {
      const { email } = await createUser();
      await api().post("/api/auth/forgot-password").send({ email });
      return String(sendMail.mock.calls[0][0].html).match(/href="([^"]+)"/)![1];
    } finally {
      vi.unstubAllEnvs();
    }
  };

  it.each([
    ["is not set", undefined, "https://nijatech.vercel.app/reset-password/"],
    ["ends with a slash", "https://shop.example/", "https://shop.example/reset-password/"],
  ])("is valid when FRONTEND_URL %s", async (_case, value, expected) => {
    expect((await linkFor(value)).startsWith(expected)).toBe(true);
  });
});
