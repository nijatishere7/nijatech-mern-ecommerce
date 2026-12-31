import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { products } from "../products.ts";

// Every product of a category has the same fields and specs, in this order and
// with these units, so two of them can be compared row by row.
const SCHEMA: Record<string, { fields: Record<string, RegExp>; specs: Record<string, RegExp> }> = {
  Laptops: {
    fields: {
      ram: /^\d+ GB$/,
      processor: /./,
      screen: /^[\d.]+ düym, \d+×\d+, \d+ Hz$/,
      memory: /^\d+ (GB|TB) SSD$/,
      weight: /^\d(\.\d+)?$/,
    },
    specs: { Qrafika: /./, "Əməliyyat sistemi": /./, "Model kodu": /./ },
  },
  Monitors: {
    fields: { screen: /^[\d.]+ düym, \d+×\d+, \d+ Hz$/, weight: /^\d(\.\d+)?$/ },
    specs: {
      Panel: /./,
      "Cavab müddəti": /^[\d.]+ ms \(GtG\)$/,
      Girişlər: /^\d × HDMI \d\.\d, \d × DisplayPort \d\.\d$/,
      "Model kodu": /./,
    },
  },
  "Graphics Cards": {
    fields: { vram: /^\d+ GB GDDR\d$/ },
    specs: {
      "Qrafik prosessor": /./,
      "Yaddaş şini": /^\d+ bit$/,
      "Boost tezliyi": /^\d+ MHz$/,
      "Tövsiyə olunan qida bloku": /^\d+ W$/,
      Çıxışlar: /^\d × HDMI \d\.\d\w, \d × DisplayPort \d\.\d\w$/,
      "Model kodu": /./,
    },
  },
  Processors: {
    fields: { processor: /./ },
    specs: {
      "Nüvə / axın": /^\d+ \/ \d+$/,
      "Maksimal tezlik": /^\d\.\d GHz$/,
      "L3 keş": /^\d+ MB$/,
      Soket: /./,
      TDP: /^\d+ W$/,
      "Model kodu": /./,
    },
  },
  Keyboards: {
    fields: {},
    specs: {
      Növ: /./,
      Svitç: /./,
      Format: /./,
      İşıqlandırma: /./,
      Qoşulma: /^(Kabelli|Simsiz) \(.+\)$/,
      "Model kodu": /./,
    },
  },
  SSD: {
    fields: { memory: /^\d+ (GB|TB)$/ },
    specs: {
      "Oxuma sürəti": /^\d+ MB\/s$/,
      "Yazma sürəti": /^\d+ MB\/s$/,
      İnterfeys: /./,
      Format: /^M\.2 \d+$/,
      "Yazma resursu": /^\d+ TBW$/,
      "Model kodu": /./,
    },
  },
  RAM: {
    fields: { ram: /^\d+ GB DDR\d$/ },
    specs: {
      Dəst: /^\d × \d+ GB$/,
      Tezlik: /^\d+ MT\/s$/,
      Gecikmə: /^CL\d+$/,
      Gərginlik: /^\d\.\d\d V$/,
      İşıqlandırma: /./,
      "Model kodu": /./,
    },
  },
  Mouses: {
    fields: {},
    specs: {
      Sensor: /./,
      "Maksimal DPI": /^\d+ DPI$/,
      "Sorğu tezliyi": /^\d+ Hz$/,
      Qoşulma: /^(Kabelli|Simsiz) \(.+\)$/,
      "Batareya (maks.)": /^\d+ saat$/,
      Çəki: /^\d+ q$/,
      "Model kodu": /./,
    },
  },
  Headphones: {
    fields: {},
    specs: {
      Qoşulma: /^(Kabelli|Simsiz) \(.+\)$/,
      Dinamik: /^\d+ mm$/,
      "Batareya (maks.)": /^\d+ saat$/,
      Mikrofon: /./,
      Çəki: /^\d+ q$/,
      "Model kodu": /./,
    },
  },
};
const PUBLIC = new URL("../../client/public/", import.meta.url);
const FIELDS = ["ram", "processor", "screen", "memory", "vram", "weight"];

describe("the sample catalog", () => {
  it("has six laptops and three products in every other category", () => {
    const counts = Object.fromEntries(
      Object.keys(SCHEMA).map((name) => [
        name,
        products.filter(({ category }) => category === name).length,
      ]),
    );

    expect(products).toHaveLength(30);
    expect(counts).toEqual(
      Object.fromEntries(Object.keys(SCHEMA).map((name) => [name, name === "Laptops" ? 6 : 3])),
    );
  });

  it.each(products.map((product) => [product.title, product] as const))(
    "gives %s the fields and specs of its category",
    (_title, product) => {
      const { fields, specs } = SCHEMA[product.category];
      const values = product as Record<string, unknown>;

      expect(FIELDS.filter((name) => values[name] != null)).toEqual(
        FIELDS.filter((name) => name in fields),
      );
      for (const [name, format] of Object.entries(fields))
        expect(String(values[name])).toMatch(format);

      expect(product.specs.map(({ label }) => label)).toEqual(Object.keys(specs));
      for (const { label, value } of product.specs) expect(value).toMatch(specs[label]);
    },
  );

  it.each(products.map(({ title, description }) => [title, description]))(
    "describes %s in Azerbaijani",
    (_title, description) => {
      expect(description).toMatch(/[əğışçöü]|oyun/i);
      expect(description).not.toMatch(/\b(with|for|and|gaming|laptop|mouse|keyboard)\b/i);
    },
  );

  it("can be bought, and starts without ratings", () => {
    for (const { price, discountedPrice, discountPercentage, stock, rating } of products) {
      expect(Number.isInteger(stock) && stock > 0).toBe(true);
      expect(rating).toBe(0);
      if (discountedPrice === null) expect(discountPercentage).toBeNull();
      else {
        expect(discountedPrice).toBeLessThan(price);
        expect(Number(discountPercentage)).toBeCloseTo((1 - discountedPrice / price) * 100, 1);
      }
    }
  });

  it("has discounts from 5% to 20%", () => {
    const discounts = products.flatMap(({ title, price, discountedPrice }) =>
      discountedPrice === null ? [] : [{ title, percent: (1 - discountedPrice / price) * 100 }],
    );

    expect(discounts).toHaveLength(10);
    expect(discounts.filter(({ percent }) => percent < 5 || percent > 20)).toEqual([]);
  });

  it("repeats no title, model code or photo", () => {
    const codes = products.map(({ specs }) => specs.at(-1)!.value);

    for (const list of [
      products.map(({ title }) => title),
      codes,
      products.flatMap(({ images }) => images),
    ])
      expect(new Set(list).size).toBe(30);
  });

  // The code is in the specs, as "Model kodu".
  it("has no model codes in the names of laptops", () => {
    const names = products.filter(({ category }) => category === "Laptops").map(({ title }) => title);

    expect(names.filter((name) => /\b(?=\S*\d)(?=\S*[a-z])\S{5,}/i.test(name))).toEqual([]);
  });

  // The rest is in the specs. One line of a card holds about 30 letters.
  it("has short names with the chip for graphics cards", () => {
    const names = products.filter(({ category }) => category === "Graphics Cards").map(({ title }) => title);

    expect(names).toHaveLength(3);
    for (const name of names) {
      expect(name).toMatch(/ (RTX|RX) \d{4}/);
      expect(name).not.toMatch(/GeForce|Radeon|Plus|\d+ ?GB?\b/);
      expect(name.length).toBeLessThanOrEqual(30);
    }
  });

  it("has a photo with a clear background for every product, and no other files", () => {
    const photos = products.flatMap(({ images }) => images);

    expect(photos.map((path) => path.replace("/images/products/", "")).sort()).toEqual(
      readdirSync(new URL("images/products/", PUBLIC)).sort(),
    );
    for (const path of photos) {
      const file = readFileSync(new URL(path.slice(1), PUBLIC));
      // The header of a WebP: its kind, then a flag for transparency.
      expect([path, file.toString("latin1", 8, 16)]).toEqual([path, "WEBPVP8X"]);
      expect([path, file[20] & 0x10]).toEqual([path, 0x10]);
    }
  });
});
