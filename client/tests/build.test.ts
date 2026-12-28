import { build, type Rollup } from "vite";
import { beforeAll, expect, it } from "vitest";

let output: Rollup.RollupOutput["output"];

beforeAll(async () => {
  ({ output } = (await build({
    logLevel: "silent",
    build: { write: false },
  })) as Rollup.RollupOutput);
}, 60_000);

const chunks = () => output.filter((file) => file.type === "chunk");

// Everything the browser needs before it can show any page.
const startModules = () => {
  const byName = new Map(chunks().map((chunk) => [chunk.fileName, chunk]));
  const seen = new Set<Rollup.OutputChunk>();
  const visit = (chunk?: Rollup.OutputChunk) => {
    if (!chunk || seen.has(chunk)) return;
    seen.add(chunk);
    chunk.imports.forEach((name) => visit(byName.get(name)));
  };
  chunks().filter((chunk) => chunk.isEntry).forEach(visit);
  return [...seen].flatMap((chunk) => chunk.moduleIds);
};

it.each(["/src/pages/", "/AdminLayout/", "/swiper/", "/sweetalert2/"])(
  "keeps %s out of the files every visitor loads",
  (part) => {
    const modules = startModules().map((id) => id.replaceAll("\\", "/"));

    expect(modules.some((id) => id.includes("/react-dom/"))).toBe(true);
    expect(modules.filter((id) => id.includes(part))).toEqual([]);
  },
);

it("ships compressed fonts, small for Azerbaijani and English text", () => {
  const fonts = output
    .filter((file) => file.type === "asset")
    .filter((file) => /\.(ttf|woff2)$/.test(file.fileName));

  expect(fonts.length).toBeGreaterThan(0);
  expect(fonts.filter((file) => !file.fileName.endsWith(".woff2"))).toEqual([]);
  // One file has every weight. These two cover our texts.
  const latin = fonts.filter((file) => file.fileName.includes("inter-latin"));
  expect(latin).toHaveLength(2);
  expect(
    latin.reduce((size, file) => size + file.source.length, 0),
  ).toBeLessThan(140 * 1024);
});
