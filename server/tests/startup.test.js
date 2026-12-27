import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import mongoose from "mongoose";
import { afterEach, beforeEach, describe, expect, inject, it } from "vitest";

const serverFile = (name) => path.resolve(import.meta.dirname, "..", name);

// Scripts run in an empty folder, so they can never load the real server/.env.
let folder;
beforeEach(() => (folder = mkdtempSync(path.join(tmpdir(), "nijatech-"))));
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const run = (args, env = {}) =>
  new Promise((resolve) => {
    const { SystemRoot, PATH } = process.env;
    const child = spawn(process.execPath, args, {
      cwd: folder,
      env: { SystemRoot, PATH, ...env },
    });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => resolve({ code, output }));
  });

const localDb = (name) => {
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

describe("product seeder", () => {
  it("refuses a database on another computer and hides its password", async () => {
    const { code, output } = await run([serverFile("seeder.js")], {
      MONGO_URI: "mongodb+srv://admin:top-secret@shop.example.net/nijatech",
    });

    expect(code).toBe(1);
    expect(output).toContain("shop.example.net");
    expect(output).toContain("--confirm-wipe");
    expect(output).not.toContain("top-secret");
  }, 20_000);

  it("still fills a local database", async () => {
    const { code } = await run([serverFile("seeder.js")], { MONGO_URI: localDb("seeded") });

    expect(code).toBe(0);
    const db = mongoose.connection.useDb("seeded");
    expect(await db.collection("products").countDocuments()).toBe(27);
    await db.dropDatabase();
  }, 20_000);
});
