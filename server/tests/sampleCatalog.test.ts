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
});
