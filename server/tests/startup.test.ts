import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import mongoose from "mongoose";
import { afterEach, beforeEach, describe, expect, inject, it } from "vitest";

const serverFile = (name: string) => path.resolve(import.meta.dirname, "..", name);

// Scripts run in an empty folder, so they can never load the real server/.env.
let folder: string;
beforeEach(() => (folder = mkdtempSync(path.join(tmpdir(), "nijatech-"))));
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const run = (args: string[], env = {}) =>
  new Promise<{ code: number | null; output: string }>((resolve) => {
    const { SystemRoot, PATH } = process.env;
    const child = spawn(process.execPath, args, {
      cwd: folder,
      env: { SystemRoot, PATH, ...env } as unknown as NodeJS.ProcessEnv,
    });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => resolve({ code, output }));
  });

const localDb = (name: string) => {
  const url = new URL(inject("mongoUri"));
  url.pathname = name;
  return url.href;
};

describe("starting the server", () => {
  it("stops and names the required settings that are missing", async () => {
    const { code, output } = await run([serverFile("app.js")]);

    expect(code).toBe(1);
    expect(output).toContain("MONGO_URI");
    expect(output).toContain("JWT_SECRET");
  }, 20_000);

  it("warns about missing optional settings, and passes .env to Cloudinary", async () => {
    writeFileSync(
      path.join(folder, ".env"),
      [
        `MONGO_URI=${localDb("startup")}`,
        "JWT_SECRET=x",
        "PORT=0",
        "CLOUDINARY_API_KEY=key-from-env-file",
      ].join("\n"),
    );
    const script = `
      await import(${JSON.stringify(pathToFileURL(serverFile("app.js")).href)});
      const { createRequire } = await import("node:module");
      const { v2 } = createRequire(${JSON.stringify(serverFile("app.js"))})("cloudinary");
      console.log("cloudinary:", v2.config().api_key);
      setTimeout(() => process.exit(0), 1500);`;

    const { output } = await run(["--input-type=module", "-e", script]);

    expect(output).toContain("Server running");
    expect(output).toContain("EMAIL_PASS");
    expect(output).toContain("cloudinary: key-from-env-file");
  }, 20_000);
});

describe("running the server", () => {
  const appUrl = JSON.stringify(pathToFileURL(serverFile("app.js")).href);
  const freePort = () =>
    new Promise<number>((resolve) => {
      const probe = net.createServer().listen(0, "127.0.0.1", () => {
        const { port } = probe.address() as net.AddressInfo;
        probe.close(() => resolve(port));
      });
    });
  const settings = (name: string, port: number) => ({
    MONGO_URI: localDb(name),
    JWT_SECRET: "x",
    PORT: String(port),
  });

  // Windows can't send SIGTERM to a program, so the program sends it itself.
  it("finishes an open request before it stops on SIGTERM", async () => {
    const port = await freePort();
    const script = `
      import http from "node:http";
      const log = console.log;
      const started = new Promise((r) => (console.log = (...a) => (log(...a), /running/.test(a[0]) && r())));
      await import(${appUrl});
      await started;
      const body = JSON.stringify({ email: "a@example.com", password: "wrong-password" });
      const request = http.request({ port: ${port}, method: "POST", path: "/api/auth/login",
        headers: { "Content-Type": "application/json", "Content-Length": body.length } },
        (res) => log("answer:", res.statusCode));
      request.write(body.slice(0, 10));
      setTimeout(() => process.emit("SIGTERM", "SIGTERM"), 300);
      setTimeout(() => http.get({ port: ${port}, path: "/api/health" }, () => log("still open"))
        .on("error", () => log("refuses new requests")), 600);
      setTimeout(() => request.end(body.slice(10)), 900);
      setTimeout(() => (log("did not stop"), process.exit(9)), 8000).unref();`;

    const { code, output } = await run(
      ["--input-type=module", "-e", script],
      settings("shutdown", port),
    );

    expect(output).toContain("refuses new requests");
    expect(output).toContain("answer: 401");
    expect(code).toBe(0);
  }, 20_000);

  it("stops with an error when the port is taken", async () => {
    const other = net.createServer();
    await new Promise<void>((resolve) => other.listen(0, "0.0.0.0", resolve));

    const script = `setTimeout(() => process.exit(9), 6000).unref(); await import(${appUrl});`;
    const { code, output } = await run(
      ["--input-type=module", "-e", script],
      settings("port", (other.address() as net.AddressInfo).port),
    );
    other.close();

    expect(output).toContain("EADDRINUSE");
    expect(output).not.toContain("Server running");
    expect(code).toBe(1);
  }, 20_000);
});

describe("product seeder", () => {
  it("refuses a database on another computer and hides its password", async () => {
    const { code, output } = await run([serverFile("seeder.ts")], {
      MONGO_URI: "mongodb+srv://admin:top-secret@shop.example.net/nijatech",
    });

    expect(code).toBe(1);
    expect(output).toContain("shop.example.net");
    expect(output).toContain("--confirm-wipe");
    expect(output).not.toContain("top-secret");
  }, 20_000);

  it("still fills a local database", async () => {
    const { code } = await run([serverFile("seeder.ts")], { MONGO_URI: localDb("seeded") });

    expect(code).toBe(0);
    const db = mongoose.connection.useDb("seeded");
    expect(await db.collection("products").countDocuments()).toBe(30);
    await db.dropDatabase();
  }, 20_000);
});

describe("specs backfill", () => {
  const db = () => mongoose.connection.useDb("backfill");
  const catalog = () => db().collection("products");
  const read = () => catalog().find().sort({ _id: 1 }).toArray();
  const backfill = (...args: string[]) =>
    run([serverFile("scripts/backfillSpecs.ts"), ...args], { MONGO_URI: localDb("backfill") });

  // Products as they were saved before the field existed.
  beforeEach(async () => {
    await db().dropDatabase();
    const updatedAt = new Date("2026-01-01");
    await catalog().insertMany([
      { title: "Samsung Odyssey G7 28", screen: "28 düym", description: "Mətn", stock: 3, updatedAt },
      { title: "AMD Ryzen 7 9800X3D", processor: "Ryzen 7", specs: [], updatedAt },
      { title: "Razer BlackWidow V4 X Green", specs: [{ label: "Növ", value: "Öz mətnim" }], updatedAt },
      { title: "Yeni məhsul", updatedAt },
    ]);
    await db().collection("users").insertOne({ name: "Nicat" });
    await db().collection("orders").insertOne({ totalPrice: 100 });
  });
  afterEach(() => db().dropDatabase());

  it("only shows the changes without --apply", async () => {
    const before = await read();
    const { code, output } = await backfill();

    expect(code).toBe(0);
    expect(output).toContain("Samsung Odyssey G7 28: Panel: IPS | ");
    expect(output).toContain("Razer BlackWidow V4 X Green: has specs, skipped");
    expect(output).toContain("Sony WH-1000XM6: not found, skipped");
    expect(output).toContain("DRY RUN: 2 products would get 10 values. Nothing was written.");
    expect(await read()).toEqual(before);
    expect(await catalog().indexes()).toHaveLength(1);
  }, 20_000);

  it("fills only empty lists and changes nothing else, also the second time", async () => {
    const before = await read();
    const { code, output } = await backfill("--apply", "backup.json");

    expect(code).toBe(0);
    expect(output).toContain("2 products got specs. No other field changed.");
    const after = await read();
    expect(after.map(({ specs }) => specs?.[0].value)).toEqual([
      "IPS",
      "8 / 16",
      "Öz mətnim",
      undefined,
    ]);
    const others = (products: typeof before) => products.map((product) => ({ ...product, specs: 0 }));
    expect(others(after)).toEqual(others(before));
    expect(await db().collection("users").countDocuments()).toBe(1);
    expect(await db().collection("orders").countDocuments()).toBe(1);

    const { EJSON } = mongoose.mongo.BSON;
    const backup = readFileSync(path.join(folder, "backup.json"), "utf8");
    expect(EJSON.parse(backup)).toEqual(before);

    const second = await backfill("--apply", "second.json");
    expect(second.output).toContain("0 products got specs.");
    expect(existsSync(path.join(folder, "second.json"))).toBe(false);
    expect(await read()).toEqual(after);
  }, 20_000);

  it("writes nothing without a new backup file", async () => {
    const before = await read();
    writeFileSync(path.join(folder, "old.json"), "keep");

    expect((await backfill("--apply")).code).toBe(1);
    expect((await backfill("--apply", "old.json")).code).toBe(1);

    expect(readFileSync(path.join(folder, "old.json"), "utf8")).toBe("keep");
    expect(await read()).toEqual(before);
  }, 20_000);
});
