import { describe, expect, it } from "vitest";

import { products } from "../products.ts";

describe("the sample catalog", () => {
  it.each(products.map(({ title, description }) => [title, description]))(
    "describes %s in Azerbaijani",
    (_title, description) => {
      expect(description).toMatch(/[əğışçöü]|oyun/i);
      expect(description).not.toMatch(/\b(with|for|and|gaming|laptop|mouse|keyboard)\b/i);
    },
  );

  const specsOf = (title: string) =>
    products.find((product) => product.title === title)!.specs?.map(
      ({ label, value }) => `${label}: ${value}`,
    );

  it("gives specs to every product that is not a laptop", () => {
    const withSpecs = products.filter(({ specs }) => specs);

    expect(withSpecs.map(({ title }) => title)).toEqual(
      products.filter(({ category }) => category !== "Laptops").map(({ title }) => title),
    );
    expect(withSpecs).toHaveLength(16);
    for (const { specs } of withSpecs) {
      const labels = specs!.map(({ label }) => label);
      expect(new Set(labels).size).toBe(labels.length);
      // The page shows these from the other fields.
      for (const label of ["Brend", "Prosessor", "RAM", "Yaddaş", "Ekran", "Kateqoriya"])
        expect(labels).not.toContain(label);
    }
  });

  // What isn't known for sure about these stays out, as the owner decided.
  it("claims nothing unconfirmed", () => {
    expect(products.find(({ title }) => title === "Samsung Odyssey G7")!.screen).toBe(
      "27 inch 240Hz QHD",
    );
    expect(specsOf("Razer DeathAdder V3")).toEqual(["Növ: Oyun siçanı", "Dizayn: Erqonomik"]);
    expect(specsOf("Logitech G Pro X Keyboard")).toEqual([
      "Növ: Mexaniki",
      "Format: TKL",
      "Qoşulma: USB, ayrılan kabel",
    ]);
    expect(specsOf("Kingston Fury 16GB DDR4")).toEqual(["Dəst: 2 × 8GB"]);
    expect(specsOf("Corsair Vengeance 32GB DDR5")).toEqual([
      "Dəst: 2 × 16GB",
      "İşıqlandırma: RGB",
      "Format: DIMM (masaüstü)",
    ]);
  });
});
